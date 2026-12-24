import {registerPlugin} from '@capacitor/core';

type NativeBuildPlugin={
 checkUpdate:(options?:{start:boolean})=>Promise<{code:number;resume:boolean;started?:boolean}>;
 openStore:()=>Promise<void>;
 review:()=>Promise<void>;
 share:(options:{message:string})=>Promise<void>;
 getBuildInfo:()=>Promise<{debug:boolean}>};

export const NativeBuild=registerPlugin<NativeBuildPlugin>('AppBuild');
