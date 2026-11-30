$ErrorActionPreference='Stop'
# Read-only DXGI enumeration. Does not change Windows/browser GPU preferences.
# Adapter LUIDs are local boot-session identifiers, not portable configuration.
Add-Type -TypeDefinition @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
public static class SerrianGraphicsAdapters {
 [StructLayout(LayoutKind.Sequential)] public struct Luid { public uint LowPart; public int HighPart; }
 [StructLayout(LayoutKind.Sequential,CharSet=CharSet.Unicode)] public struct Desc {
  [MarshalAs(UnmanagedType.ByValTStr,SizeConst=128)] public string Description;
  public uint VendorId,DeviceId,SubSysId,Revision;
  public UIntPtr DedicatedVideoMemory,DedicatedSystemMemory,SharedSystemMemory;
  public Luid AdapterLuid; public uint Flags;
 }
 [ComImport,Guid("770aae78-f26f-4dba-a829-253c83d1b387"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface Factory {
  void SetPrivateData();void SetPrivateDataInterface();void GetPrivateData();void GetParent();
  void EnumAdapters();void MakeWindowAssociation();void GetWindowAssociation();void CreateSwapChain();void CreateSoftwareAdapter();
  [PreserveSig] int EnumAdapters1(uint index,out Adapter adapter);
 }
 [ComImport,Guid("29038f61-3839-4626-91fd-086879011a05"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface Adapter {
  void SetPrivateData();void SetPrivateDataInterface();void GetPrivateData();void GetParent();
  void EnumOutputs();void GetDesc();void CheckInterfaceSupport();
  [PreserveSig] int GetDesc1(out Desc desc);
 }
 [DllImport("dxgi.dll")] static extern int CreateDXGIFactory1(ref Guid id,out Factory factory);
 public static object[] Read() {
  var id=new Guid("770aae78-f26f-4dba-a829-253c83d1b387");Factory factory;
  Marshal.ThrowExceptionForHR(CreateDXGIFactory1(ref id,out factory));var rows=new List<object>();
  try { for(uint i=0;i<32;i++) { Adapter adapter;int hr=factory.EnumAdapters1(i,out adapter);
   if(hr==unchecked((int)0x887A0002))break;Marshal.ThrowExceptionForHR(hr);
   try { Desc d;Marshal.ThrowExceptionForHR(adapter.GetDesc1(out d));rows.Add(new {
    name=d.Description,vendorId=d.VendorId,deviceId=d.DeviceId,dedicatedVideoBytes=d.DedicatedVideoMemory.ToUInt64(),
    sharedMemoryMaximumBytes=d.SharedSystemMemory.ToUInt64(),software=(d.Flags&2)!=0,
    luid=d.AdapterLuid.HighPart.ToString()+","+d.AdapterLuid.LowPart.ToString()
   }); } finally { Marshal.FinalReleaseComObject(adapter); }
  }} finally { Marshal.FinalReleaseComObject(factory); }
  return rows.ToArray();
 }
}
'@
[SerrianGraphicsAdapters]::Read() | ConvertTo-Json -Depth 4
