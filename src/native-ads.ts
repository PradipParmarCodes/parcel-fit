import {
 AdMob,
 BannerAdPluginEvents,
 BannerAdPosition,
 MaxAdContentRating,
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
 retry:()=>void;
 privacyRequired:(value:boolean)=>void;
};

/** Native Android AdMob placements used by the Capacitor app. */
export class NativeAds {
 private initialization:Promise<boolean>|null=null;
 private ready=false;
 private testing:boolean;
 private interstitialPrepared=false;
 private interstitialLoad:Promise<boolean>|null=null;
 private bannerVisible=false;
 private wantsBanner=false;
 private timer?:ReturnType<typeof setTimeout>;
 private delay=30000;

 private retryLater(){
  if(this.timer)return;
  this.timer=setTimeout(()=>{
   this.timer=undefined;
   if(!document.hidden)this.options.retry();
  },this.delay);
  this.delay=Math.min(this.delay*2,300000);
 }

 async privacy(){
  await AdMob.showPrivacyOptionsForm();
  await this.setHomeVisible(false);
  this.interstitialPrepared=false;
  this.initialization=null;
  this.ready=false;
  this.options.retry();
 }
 private bannerSizeListenerAdded=false;

 constructor(private options:NativeAdsOptions){this.testing=options.testing;}

 get canRequestAds():boolean{return this.ready;}

 initialize():Promise<boolean>{
  if(this.initialization)return this.initialization;
  if(!this.options.enabled){this.initialization=Promise.resolve(false);return this.initialization;}
  this.initialization=this.initializeOnce().then(ready=>{this.ready=ready;if(!ready){this.initialization=null;this.retryLater();}return ready;});
  return this.initialization;
 }

 private async initializeOnce():Promise<boolean>{
  try{
   try{this.testing=this.testing||(await NativeBuild.getBuildInfo()).debug;}catch{this.testing=true;}
   const consent=await AdMob.requestConsentInfo();
   this.options.privacyRequired(consent.privacyOptionsRequirementStatus==='REQUIRED');
   const result=consent.isConsentFormAvailable&&consent.status==='REQUIRED'?await AdMob.showConsentForm():consent;
   if(!result.canRequestAds)return false;
   await AdMob.initialize({maxAdContentRating:MaxAdContentRating.General,tagForChildDirectedTreatment:true});
   void this.prepareInterstitial();
   return true;
  }catch(error){
   console.warn('AdMob initialization failed',error);
   return false;
  }
 }

 async setHomeVisible(visible:boolean):Promise<void>{
  this.wantsBanner=visible;
  if(visible&&!await this.initialize())return;
  if(this.wantsBanner!==visible||visible===this.bannerVisible)return;
  this.bannerVisible=visible;
  if(!visible){
   this.options.home.style.setProperty('--native-banner-space','0px');
   try{await AdMob.hideBanner();}catch{}
   return;
  }
  this.options.home.style.setProperty('--native-banner-space','50px');
  try{
  if(!this.bannerSizeListenerAdded){
   await AdMob.addListener(BannerAdPluginEvents.FailedToLoad,error=>this.bannerFailed(error));
   await AdMob.addListener(BannerAdPluginEvents.Loaded,()=>{this.delay=30000;});
   this.bannerSizeListenerAdded=true;
   await AdMob.addListener(BannerAdPluginEvents.SizeChanged,size=>{
    if(this.bannerVisible)this.options.home.style.setProperty('--native-banner-space',`${size.height}px`);
   });
  }
   if(!this.wantsBanner)return;
   await AdMob.showBanner({
    adId:this.testing?'ca-app-pub-3940256099942544/9214589741':bannerId,
    adSize:BannerAdSize.ADAPTIVE_BANNER,
    position:BannerAdPosition.BOTTOM_CENTER,
    isTesting:this.testing,
   });
  }catch(error){this.bannerFailed(error);}
 }

 private bannerFailed(error:unknown){
   this.bannerVisible=false;
   this.options.home.style.setProperty('--native-banner-space','0px');
   console.warn('AdMob banner failed to load',error);
   if(this.wantsBanner)this.retryLater();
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
   await AdMob.prepareRewardVideoAd({adId:this.testing?'ca-app-pub-3940256099942544/5224354917':rewardedId,isTesting:this.testing});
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
  this.interstitialLoad=AdMob.prepareInterstitial({adId:this.testing?'ca-app-pub-3940256099942544/1033173712':interstitialId,isTesting:this.testing}).then(()=>{
   this.interstitialPrepared=true;
   return true;
  }).catch(error=>{
   console.warn('AdMob interstitial failed to load',error);
   return false;
  }).finally(()=>{this.interstitialLoad=null;});
  return this.interstitialLoad;
 }
}
