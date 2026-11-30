"""Retarget a bounded CC0 authored-animation subset to the existing 53-bone rig.

Runs with the pinned Blender embedded Python/mathutils, offline. No new mesh,
rest pose, inverse bind, skin, class, statistic or canonical speed is created.
"""
import bpy, json, math, struct, hashlib, sys, statistics, copy
from pathlib import Path
from mathutils import Vector, Quaternion, Matrix

ROOT = Path(__file__).resolve().parent.parent
assert bpy.app.version == (4, 5, 17), bpy.app.version_string
def arg(name, default=None):
    return sys.argv[sys.argv.index(name)+1] if name in sys.argv else default
SOURCE = Path(arg('--source', str(ROOT / '.local/animation-v006/ual-root-motion.glb')))
OUT = Path(arg('--output-dir', str(ROOT / '.local/animation-v006/output')))
OUT.mkdir(parents=True, exist_ok=True)
CATALOG = json.loads((ROOT / 'assets/manifests/appearance.json').read_text(encoding='utf8'))
BONES = CATALOG['rig']['bones']
NAMES = [b['name'] for b in BONES]
BY_NAME = {b['name']: b for b in BONES}
ALIASES = {'Root': 'root', 'head': 'Head'}
SELECTED = ['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Sword_Idle','Idle_Torch_Loop']

def q(values): return Quaternion((values[3], *values[:3])).normalized()
def xyzw(value):
    a = value.normalized()
    return [round(a.x,7),round(a.y,7),round(a.z,7),round(a.w,7)]
def xyz(value): return [round(x,7) for x in value]
IDENTITY = Quaternion((1,0,0,0))
UP = Vector((0,1,0))

class Glb:
    def __init__(self, path):
        data = path.read_bytes()
        assert data[:4] == b'glTF' and struct.unpack_from('<I',data,4)[0] == 2
        length = struct.unpack_from('<I',data,12)[0]
        self.g = json.loads(data[20:20+length])
        self.bin = data[28+length:]
        self.parents = {}
        for i,node in enumerate(self.g['nodes']):
            for child in node.get('children',[]): self.parents[child] = i
        self.names = {node['name']:i for i,node in enumerate(self.g['nodes'])}
        self.cache = {}
    def accessor(self, i):
        if i in self.cache: return self.cache[i]
        a = self.g['accessors'][i]
        assert a['componentType'] == 5126 and 'sparse' not in a
        v = self.g['bufferViews'][a['bufferView']]
        size = {'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
        start = v.get('byteOffset',0)+a.get('byteOffset',0)
        stride = v.get('byteStride',size*4)
        values = [struct.unpack_from('<'+'f'*size,self.bin,start+k*stride) for k in range(a['count'])]
        self.cache[i] = values
        return values
    def clip(self, name):
        animation = next(a for a in self.g['animations'] if a['name']==name)
        channels = []
        duration = 0
        for channel in animation['channels']:
            sampler = animation['samplers'][channel['sampler']]
            assert sampler.get('interpolation','LINEAR') == 'LINEAR'
            times = [v[0] for v in self.accessor(sampler['input'])]
            duration = max(duration,times[-1])
            channels.append((channel['target']['node'],channel['target']['path'],times,self.accessor(sampler['output'])))
        return {'name':name,'duration':duration,'channels':channels}
    def globals(self, clip=None, time=0):
        nodes = self.g['nodes']
        local = [{'p':Vector(n.get('translation',(0,0,0))),'q':q(n.get('rotation',(0,0,0,1)))} for n in nodes]
        if clip:
            for node,path,times,values in clip['channels']:
                k = max(0,min(len(times)-2,next((i-1 for i,t in enumerate(times) if t>time),len(times)-2)))
                if time <= times[0]: a,b,t = values[0],values[0],0
                elif time >= times[-1]: a,b,t = values[-1],values[-1],0
                else: a,b,t = values[k],values[k+1],(time-times[k])/(times[k+1]-times[k])
                if path=='rotation': local[node]['q']=q(a).slerp(q(b),t)
                elif path=='translation': local[node]['p']=Vector(a).lerp(Vector(b),t)
                elif path=='scale': assert max(abs(x-1) for x in a)<.001
        result = {}
        def visit(i):
            if i in result: return result[i]
            value=local[i]
            if i in self.parents:
                parent=visit(self.parents[i]);result[i]={'p':parent['p']+parent['q']@value['p'],'q':parent['q']@value['q']}
            else: result[i]=value
            return result[i]
        for i in range(len(nodes)): visit(i)
        return {name:result[i] for name,i in self.names.items()}

source = Glb(SOURCE)
SREST = source.globals()
TREST = {}
for bone in BONES:
    parent=TREST.get(bone['parent'],{'p':Vector((0,0,0)),'q':IDENTITY})
    TREST[bone['name']]={'p':parent['p']+parent['q']@Vector(bone['translation']),'q':parent['q']@q(bone['rotation'])}
assert len(BONES)==53 and all(ALIASES.get(name,name) in SREST for name in NAMES)
# Align the physical direction of each target rest-bone Y axis to the source
# T-rest direction before transferring authored world rotations. Copying raw
# source local quaternions onto the target bent A-rest would distort the arms.
ALIGNED = {}
for name in NAMES:
    src=SREST[ALIASES.get(name,name)]['q'];target=TREST[name]['q']
    ALIGNED[name]=(target@UP).rotation_difference(src@UP)@target if name!='Root' else target
leg_scale=(TREST['pelvis']['p'].y-TREST['ball_l']['p'].y)/(SREST['pelvis']['p'].y-SREST['ball_l']['p'].y)

def positions(rotations,pelvis):
    result={}
    for bone in BONES:
        name=bone['name'];parent=bone['parent']
        if parent is None: result[name]=Vector(bone['translation'])
        else: result[name]=result[parent]+rotations[parent]@(pelvis if name=='pelvis' else Vector(bone['translation']))
    return result

# Bone Y-axis alignment solves the limb T/A-rest mismatch, but the two rigs use
# different off-axis offsets through chest/neck joints. Without this additional
# profile rest correction it adds about10 degrees of forward hunch to all gaits.
# Derive one constant profile offset from sampled source/target head/hip geometry,
# rather than replacing or flattening each authored pose. Applied to descendants,
# only the spine_01 local rotation changes; relative authored joint motion stays.
UPPER_BODY=[]
for name in NAMES:
    ancestor=name
    while ancestor is not None and ancestor!='spine_01': ancestor=BY_NAME[ancestor]['parent']
    if ancestor=='spine_01': UPPER_BODY.append(name)
def uncorrected_pose(clip,time):
    pose=source.globals(clip,time)
    rotations={name:pose[ALIASES.get(name,name)]['q']@SREST[ALIASES.get(name,name)]['q'].inverted()@ALIGNED[name] for name in NAMES}
    rotations['Root']=TREST['Root']['q'].copy()
    delta=(pose['pelvis']['p']-pose['root']['p'])-(SREST['pelvis']['p']-SREST['root']['p'])
    wanted=TREST['pelvis']['p']+delta*leg_scale
    pelvis=TREST['Root']['q'].inverted()@(wanted-TREST['Root']['p'])
    return pose,rotations,pelvis

# One neutral reference does not represent the off-axis chest offsets throughout
# a gait. Calibrate the constant offset from eight phases of each selected loop,
# then use their median for every sample. Relative authored motion is preserved;
# this is not per-frame posture replacement or artistic acceptance.
torso_calibration=[]
for source_name in ['Idle_Loop','Walk_Loop','Jog_Fwd_Loop']:
    clip=source.clip(source_name)
    for phase in [i/8 for i in range(8)]:
        pose,rotations,pelvis=uncorrected_pose(clip,clip['duration']*phase)
        source_vector=pose['Head']['p']-pose['pelvis']['p']
        source_pitch=math.atan2(source_vector.z,source_vector.y)
        def reference_pitch(angle):
            correction=Quaternion(Vector((1,0,0)),angle)
            candidate={name:(correction@value if name in UPPER_BODY else value) for name,value in rotations.items()}
            points=positions(candidate,pelvis);vector=points['head']-points['pelvis']
            return math.atan2(vector.z,vector.y)
        lower,upper=math.radians(-20),math.radians(20)
        assert reference_pitch(lower)<=source_pitch<=reference_pitch(upper), 'Torso reference cannot be calibrated within bounded search'
        for _ in range(28):
            middle=(lower+upper)/2
            if reference_pitch(middle)<source_pitch: lower=middle
            else: upper=middle
        torso_calibration.append((lower+upper)/2)
torso_angle=statistics.median(torso_calibration)
assert abs(math.degrees(torso_angle))<=15, ('Torso constant correction exceeds reviewed15-degree bound',math.degrees(torso_angle))
TORSO_CORRECTION=Quaternion(Vector((1,0,0)),torso_angle)

def sole(points,side,rest):
    return min(points['foot_'+side].y-rest['foot_'+side]['p'].y,points['ball_'+side].y-rest['ball_'+side]['p'].y)

def sample(clip,time,correct_torso=True):
    pose,rotations,pelvis=uncorrected_pose(clip,time)
    if correct_torso:
        for name in UPPER_BODY: rotations[name]=TORSO_CORRECTION@rotations[name]
    points=positions(rotations,pelvis)
    source_points={name:value['p'] for name,value in pose.items()}
    desired_floor=max(0,min(sole(source_points,'l',SREST),sole(source_points,'r',SREST)))*leg_scale
    correction=desired_floor-min(sole(points,'l',TREST),sole(points,'r',TREST))
    assert abs(correction)<.35, ('Unexpected retarget ground correction',clip['name'],time,correction)
    pelvis+=TREST['Root']['q'].inverted()@Vector((0,correction,0))
    return {'r':rotations,'p':pelvis,'points':positions(rotations,pelvis)}

def contact_components(flags):
    count=len(flags)
    if all(flags): return [list(range(count))]
    result=[]
    for i in range(count):
        if flags[i] and not flags[(i-1)%count]:
            group=[];j=i
            while flags[j%count] and len(group)<count: group.append(j%count);j+=1
            result.append(group)
    return result

def contact_flags(samples,side):
    return [sole(s['points'],side,TREST)<.035 for s in samples]

def stance_speed(samples,times,duration):
    values=[]
    for side in ['l','r']:
        for group in contact_components(contact_flags(samples,side)):
            for a,b in zip(group,group[1:]):
                dt=times[b]-times[a] if b>a else duration-times[a]+times[b]
                velocity=(samples[b]['points']['foot_'+side].z-samples[a]['points']['foot_'+side].z)/dt
                if -.25>velocity>-8: values.append(-velocity)
    assert len(values)>=4, ('Insufficient planted-foot travel for cadence',values)
    return statistics.median(values)

def fit_leg(s,name,goal):
    side=name[-1];thigh='thigh_'+side;calf='calf_'+side;foot='foot_'+side
    points=s['points'];hip=points[thigh];knee=points[calf];ankle=points[foot]
    l1=Vector(BY_NAME[calf]['translation']).length;l2=Vector(BY_NAME[foot]['translation']).length
    distance=(goal-hip).length
    if distance<.001: return
    length=max(abs(l1-l2)+.001,min(l1+l2-.0001,distance));axis=(goal-hip).normalized()
    actual=hip+axis*length
    pole=knee-hip-axis*(knee-hip).dot(axis)
    if pole.length<.0001: pole=Vector((0,0,1))-axis*axis.z
    pole.normalize();along=(l1*l1-l2*l2+length*length)/(2*length)
    bend=math.sqrt(max(0,l1*l1-along*along));wanted_knee=hip+axis*along+pole*bend
    s['r'][thigh]=(knee-hip).rotation_difference(wanted_knee-hip)@s['r'][thigh]
    old_lower=s['r'][calf]@Vector(BY_NAME[foot]['translation'])
    s['r'][calf]=old_lower.rotation_difference(actual-wanted_knee)@s['r'][calf]
    s['points']=positions(s['r'],s['p'])

def stabilize_contacts(samples,times,duration,speed):
    corrected=0;max_delta=0
    for side in ['l','r']:
        foot='foot_'+side
        for group in contact_components(contact_flags(samples,side)):
            if len(group)<4: continue
            start=group[0]
            clock=[times[i]+(duration if i<start else 0) for i in group]
            anchor=statistics.median(samples[i]['points'][foot].z+speed*t for i,t in zip(group,clock))
            for k,(i,t) in enumerate(zip(group,clock)):
                offset=anchor-speed*t-samples[i]['points'][foot].z
                weight=min(1,k/2,(len(group)-1-k)/2)
                delta=max(-.12,min(.12,offset))*weight
                if abs(delta)>.00001:
                    goal=samples[i]['points'][foot].copy();goal.z+=delta
                    fit_leg(samples[i],foot,goal);corrected+=1;max_delta=max(max_delta,abs(delta))
    return {'correctedSamples':corrected,'maximumAnkleZCorrectionMetres':round(max_delta,6),'method':'Bounded offline two-bone contact correction; no runtime slope/terrain IK'}

def slide_stat(samples,times,duration,speed):
    speeds=[]
    for side in ['l','r']:
        flags=contact_flags(samples,side)
        for i in range(len(samples)-1):
            if flags[i] and flags[i+1]:
                v=(samples[i+1]['points']['foot_'+side].z-samples[i]['points']['foot_'+side].z)/(times[i+1]-times[i])+speed
                speeds.append(v)
    return {'samples':len(speeds),'rmsMetresPerSecond':round(math.sqrt(sum(v*v for v in speeds)/max(1,len(speeds))),6),'maximumMetresPerSecond':round(max([abs(v) for v in speeds] or [0]),6)}

def contact_intervals(samples,times,duration,side):
    flags=contact_flags(samples,side);groups=[];start=None
    for i,flag in enumerate(flags+[False]):
        if flag and start is None: start=i
        if not flag and start is not None:
            groups.append([round(times[start]/duration,6),round(times[min(i,len(times)-1)]/duration,6)]);start=None
    assert len(groups)<=4
    return groups

clips=[];analysis=[]
for state,source_name in [('idle','Idle_Loop'),('walk','Walk_Loop'),('run','Jog_Fwd_Loop')]:
    clip=source.clip(source_name);duration=clip['duration'];count=round(duration*30)
    times=[i*duration/count for i in range(count)]
    samples=[sample(clip,t) for t in times]
    # The upstream jog is a fast, long-stride motion (~5m root travel/cycle).
    # Compress forward/back ankle excursion to a moderate demonstration jog,
    # solving unchanged leg lengths instead of slowing the entire cycle into
    # conspicuous slow motion. This is an artistic adaptation, never a rule.
    stride_scale=.58 if state=='run' else 1.0
    if stride_scale!=1:
        for s in samples:
            for side in ['l','r']:
                foot='foot_'+side;goal=s['points'][foot].copy();hip_z=s['points']['pelvis'].z
                goal.z=hip_z+(goal.z-hip_z)*stride_scale
                fit_leg(s,foot,goal)
    speed=0 if state=='idle' else stance_speed(samples,times,duration)
    before=slide_stat(samples,times,duration,speed)
    original_samples=copy.deepcopy(samples)
    correction=stabilize_contacts(samples,times,duration,speed) if speed else {'correctedSamples':0,'maximumAnkleZCorrectionMetres':0}
    after=slide_stat(samples,times,duration,speed)
    if after['rmsMetresPerSecond']>before['rmsMetresPerSecond']:
        samples=original_samples
        correction={'attempted':True,'retained':False,'reason':'Broad ankle-slip metric increased; correction rejected rather than represented as improvement'}
        after=before
    elif speed: correction['retained']=True
    contacts={label:contact_intervals(samples,times,duration,side) for label,side in [('left','l'),('right','r')]}
    samples.append(copy.deepcopy(samples[0]));times.append(duration)
    tracks=[]
    for name in NAMES:
        parent=BY_NAME[name]['parent']
        values=[xyzw(s['r'][parent].inverted()@s['r'][name] if parent else s['r'][name]) for s in samples]
        for i in range(1,len(values)):
            if sum(a*b for a,b in zip(values[i-1],values[i]))<0: values[i]=[-v for v in values[i]]
        if all(max(abs(a-b) for a,b in zip(v,values[0]))<.000001 for v in values): values=values[:1]
        tracks.append({'bone':name,'values':values})
    clips.append({'state':state,'sourceClip':source_name,'durationSeconds':round(duration,7),'nominalSpeedMps':round(speed,7),'strideMetres':round(speed*duration,7),'times':[round(t,7) for t in times],'rotations':tracks,'pelvisTranslations':[xyz(s['p']) for s in samples],'contacts':contacts})
    source_start=source.globals(clip,0)['root']['p'];source_end=source.globals(clip,duration)['root']['p']
    analysis.append({'state':state,'sourceClip':source_name,'durationSeconds':duration,'frames':len(times),'spatialStrideScale':stride_scale,'nominalSpeedMps':speed,'sourceRootDisplacementMetres':(source_end-source_start).length,'beforeContactCorrection':before,'afterContactCorrection':after,'contactCorrection':correction,'soleHeightRange':{side:[min(sole(s['points'],side,TREST) for s in samples),max(sole(s['points'],side,TREST) for s in samples)] for side in ['l','r']}})

carry=[]
for mode,source_name in [('sword-shield','Sword_Idle'),('staff','Idle_Torch_Loop')]:
    clip=source.clip(source_name);s=sample(clip,clip['duration']*.25)
    values=[]
    for name in NAMES:
        if name.startswith(('clavicle_','upperarm_','lowerarm_','hand_','index_','middle_','pinky_','ring_','thumb_')):
            parent=BY_NAME[name]['parent'];values.append({'bone':name,'value':xyzw(s['r'][parent].inverted()@s['r'][name])})
    carry.append({'id':mode,'sourceClip':source_name,'rotations':values})

package={'schemaVersion':1,'packageId':'serrian.animation.village','revision':1,'rigProfile':CATALOG['rig']['profile'],'restPose':CATALOG['rig']['restPose'],'rootMotion':'in-place','coordinateSystem':'gltf-local-absolute','sampleRate':30,'rigRestSha256':arg('--rig-rest-sha256'),'rig':BONES,'clips':clips,'carryPoses':carry}
assert package['rigRestSha256'] and len(package['rigRestSha256'])==64
text=json.dumps(package,separators=(',',':'),ensure_ascii=False)+'\n'
(OUT/'village-motion-r1.json').write_text(text,encoding='utf8',newline='\n')
def lean(points,head='head'):
    v=points[head]-points['pelvis']
    return math.degrees(math.atan2(v.z,v.y))
torso_observations=[]
for state,source_name in [('idle','Idle_Loop'),('walk','Walk_Loop'),('run','Jog_Fwd_Loop')]:
    clip=source.clip(source_name)
    for phase in [0,.125,.25,.5,.75]:
        time=clip['duration']*phase;original=sample(clip,time,False);corrected=sample(clip,time,True);upstream=source.globals(clip,time)
        torso_observations.append({'state':state,'phase':phase,'sourceLeanDegrees':round(lean({name:value['p'] for name,value in upstream.items()},'Head'),4),'priorRetargetLeanDegrees':round(lean(original['points']),4),'correctedLeanDegrees':round(lean(corrected['points']),4)})
report={'tool':'Blender '+bpy.app.version_string,'sourceFile':SOURCE.name,'sourceSha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'availableSourceClips':[a['name'] for a in source.g['animations']],'selectedSourceClips':SELECTED,'aliases':ALIASES,'targetProfile':CATALOG['rig']['profile'],'targetRestSha256':package['rigRestSha256'],'targetBoneCount':len(BONES),'legScale':leg_scale,'retarget':'Per-bone physical-axis T alignment and constant bounded torso-rest segment correction, followed by authored global-rotation transfer to unchanged target local rest offsets; in-place root, source-relative pelvis sway/bob and bounded flat-ground contact calibration. Runtime overlays use sampled authored carry hand poses.','torsoRestCorrection':{'root':'spine_01','quaternion':xyzw(TORSO_CORRECTION),'angleDegrees':math.degrees(TORSO_CORRECTION.angle),'maximumAllowedDegrees':15,'method':'One constant upper-body pitch, median compensation across24 sampled source/target references; original relative authored rotations remain unchanged below spine_01','referenceCorrectionRangeDegrees':[min(math.degrees(a) for a in torso_calibration),max(math.degrees(a) for a in torso_calibration)],'observations':torso_observations},'analysis':analysis,'packageBytes':len(text.encode()),'packageSha256':hashlib.sha256(text.encode()).hexdigest(),'limitations':['Authored source animations, not represented as motion capture.','Contact correction is offline for the test body on flat ground; no individual runtime stair/slope IK.','Cadence uses measured planted-foot travel; source RM distances are recorded but do not establish canonical motion.','Start/stop and turns use runtime blending/lean, not a combat or transition-animation library.','Torso correction removes a measured rest-offset bias for this profile; it does not prove owner-approved posture or support arbitrary rigs.']}
(OUT/'preparation-report.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8',newline='\n')
print(json.dumps({'output':str(OUT),'bytes':report['packageBytes'],'analysis':analysis}))
