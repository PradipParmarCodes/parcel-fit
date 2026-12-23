import {
 AdMob,
 BannerAdPluginEvents,
 BannerAdPosition,
 BannerAdSize,
 InterstitialAdPluginEvents,
 RewardAdPluginEvents,
} from '@capacitor-community/admob';
import {NativeBuild} from './native-build';

const bannerId='ca-app-pub-7294582143083989/7364995753';
const interstitialId='ca-app-pub-7294582143083989/1190469646';
const rewardedId='ca-app-pub-7294582143083989/2458127315';

export type NativeAdsOptions={
 home:HTMLElement;
 testing:boolean;
 enabled:boolean;
 onPause:()=>void;
 onResume:()=>void;
};

/** Native Android AdMob placements used by the Capacitor app. */
export class NativeAds {
 private initialization:Promise<boolean>|null=null;
 private ready=false;
 private testing:boolean;
 private interstitialPrepared=false;
 private interstitialLoad:Promise<boolean>|null=null;
 private bannerVisible=false;
 private bannerSizeListenerAdded=false;

 constructor(private options:NativeAdsOptions){this.testing=options.testing;}

 get canRequestAds():boolean{return this.ready;}

 initialize():Promise<boolean>{
  if(this.initialization)return this.initialization;
  if(!this.options.enabled){this.initialization=Promise.resolve(false);return this.initialization;}
  this.initialization=this.initializeOnce().then(ready=>{this.ready=ready;return ready;});
  return this.initialization;
 }

 private async initializeOnce():Promise<boolean>{
  try{
   try{this.testing=this.testing||(await NativeBuild.getBuildInfo()).debug;}catch{}
   const consent=await AdMob.requestConsentInfo();
   const result=consent.isConsentFormAvailable?await AdMob.showConsentForm():consent;
   if(!result.canRequestAds)return false;
   await AdMob.initialize();
   void this.prepareInterstitial();
   return true;
  }catch(error){
   console.warn('AdMob initialization failed',error);
   return false;
  }
 }

 async setHomeVisible(visible:boolean):Promise<void>{
  if(!await this.initialize())return;
  if(visible===this.bannerVisible)return;
  this.bannerVisible=visible;
  if(!visible){
   this.options.home.style.setProperty('--native-banner-space','0px');
   try{await AdMob.hideBanner();}catch{}
   return;
  }
  this.options.home.style.setProperty('--native-banner-space','50px');
  if(!this.bannerSizeListenerAdded){
   this.bannerSizeListenerAdded=true;
   await AdMob.addListener(BannerAdPluginEvents.SizeChanged,size=>{
    if(this.bannerVisible)this.options.home.style.setProperty('--native-banner-space',`${size.height}px`);
   });
  }
  try{
   await AdMob.showBanner({
    adId:bannerId,
    adSize:BannerAdSize.ADAPTIVE_BANNER,
    position:BannerAdPosition.BOTTOM_CENTER,
    isTesting:this.testing,
   });
  }catch(error){
   this.bannerVisible=false;
   this.options.home.style.setProperty('--native-banner-space','0px');
   console.warn('AdMob banner failed to load',error);
  }
 }

 async showInterstitial():Promise<void>{
  if(!await this.initialize())return;
  if(!this.interstitialPrepared&&!await this.prepareInterstitial())return;
  this.interstitialPrepared=false;
  let finish!:()=>void;
  const closed=new Promise<void>(resolve=>{finish=resolve;});
  const handles=await Promise.all([
   AdMob.addListener(InterstitialAdPluginEvents.Dismissed,finish),
   AdMob.addListener(InterstitialAdPluginEvents.FailedToShow,finish),
  ]);
  let timer:ReturnType<typeof setTimeout>|undefined;
  this.options.onPause();
  try{
   await AdMob.showInterstitial();
   timer=setTimeout(finish,60_000);
   await closed;
  }catch(error){
   console.warn('AdMob interstitial failed to show',error);
  }finally{
   if(timer!==undefined)clearTimeout(timer);
   await Promise.all(handles.map(handle=>handle.remove()));
   this.options.onResume();
   void this.prepareInterstitial();
  }
 }

 async showRewarded():Promise<boolean>{
  if(!await this.initialize())return false;
  try{
   await AdMob.prepareRewardVideoAd({adId:rewardedId,isTesting:this.testing});
   let finish!:(earned:boolean)=>void;
   const dismissed=new Promise<boolean>(resolve=>{finish=resolve;});
   let earned=false;
   const handles=await Promise.all([
    AdMob.addListener(RewardAdPluginEvents.Rewarded,()=>{earned=true;}),
    AdMob.addListener(RewardAdPluginEvents.Dismissed,()=>finish(earned)),
    AdMob.addListener(RewardAdPluginEvents.FailedToShow,()=>finish(false)),
   ]);
   let timer:ReturnType<typeof setTimeout>|undefined;
   this.options.onPause();
   try{
    void AdMob.showRewardVideoAd().catch(()=>finish(false));
    timer=setTimeout(()=>finish(false),60_000);
    return await dismissed;
   }finally{
    if(timer!==undefined)clearTimeout(timer);
    await Promise.all(handles.map(handle=>handle.remove()));
    this.options.onResume();
   }
  }catch(error){
   console.warn('AdMob rewarded ad failed',error);
   return false;
  }
 }

 private async prepareInterstitial():Promise<boolean>{
  if(this.interstitialPrepared)return true;
  if(this.interstitialLoad)return this.interstitialLoad;
  this.interstitialLoad=AdMob.prepareInterstitial({adId:interstitialId,isTesting:this.testing}).then(()=>{
   this.interstitialPrepared=true;
   return true;
  }).catch(error=>{
   console.warn('AdMob interstitial failed to load',error);
   return false;
  }).finally(()=>{this.interstitialLoad=null;});
  return this.interstitialLoad;
 }
}
