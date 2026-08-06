import { Capacitor } from '@capacitor/core'
import { AdMob, InterstitialAdPluginEvents } from '@capacitor-community/admob'
import type { AdOptions, AdLoadInfo } from '@capacitor-community/admob'
import {
    ADMOB_ANDROID_INTERSTITIAL_AD_UNIT_ID,
    ADMOB_IOS_INTERSTITIAL_AD_UNIT_ID,
    SHOULD_USE_TEST_ADS,
} from './admobConfig'

export async function initializeAds() {
    if (!Capacitor.isNativePlatform()) {
        return
    }

    try {
        await AdMob.initialize()
    } catch (error) {
        console.error('AdMob initialization failed', error)
    }
}

export async function showInterstitialAd() {
    if (!Capacitor.isNativePlatform()) {
        return
    }

    try {
        const platform = Capacitor.getPlatform()
        const adId = platform === 'android'
            ? ADMOB_ANDROID_INTERSTITIAL_AD_UNIT_ID
            : ADMOB_IOS_INTERSTITIAL_AD_UNIT_ID

        const options: AdOptions = {
            adId,
            isTesting: SHOULD_USE_TEST_ADS,
        }

        AdMob.addListener(InterstitialAdPluginEvents.Loaded, (info: AdLoadInfo) => {
            console.log('Interstitial loaded', info)
        })

        await AdMob.prepareInterstitial(options)
        await AdMob.showInterstitial()
    } catch (error) {
        console.error('Interstitial ad failed', error)
    }
}
