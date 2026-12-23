import {registerPlugin} from '@capacitor/core';

type NativeBuildPlugin={getBuildInfo:()=>Promise<{debug:boolean}>};

export const NativeBuild=registerPlugin<NativeBuildPlugin>('AppBuild');
