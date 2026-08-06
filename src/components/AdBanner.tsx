import { useEffect } from 'react'
import { Capacitor } from '@capacitor/core'
import {
    AdMob,
    BannerAdPosition,
    BannerAdSize,
} from '@capacitor-community/admob'
import {
    ADMOB_ANDROID_BANNER_AD_UNIT_ID,
    ADMOB_IOS_BANNER_AD_UNIT_ID,
    SHOULD_USE_TEST_ADS,
} from '../admobConfig'

export default function AdBanner() {
    useEffect(() => {
        if (!Capacitor.isNativePlatform()) {
            return
        }

        const platform = Capacitor.getPlatform()
        const adUnitId = platform === 'android' ? ADMOB_ANDROID_BANNER_AD_UNIT_ID : ADMOB_IOS_BANNER_AD_UNIT_ID

        let cancelled = false

        const loadBanner = async () => {
            try {
                await AdMob.initialize()
                await AdMob.showBanner({
                    adId: adUnitId,
                    adSize: BannerAdSize.BANNER,
                    position: BannerAdPosition.BOTTOM_CENTER,
                    margin: 0,
                    isTesting: SHOULD_USE_TEST_ADS,
                })
            } catch (error) {
                if (!cancelled) {
                    console.error('AdMob banner failed to load', error)
                }
            }
        }

        void loadBanner()

        return () => {
            cancelled = true
            void AdMob.removeBanner()
        }
    }, [])

    if (!Capacitor.isNativePlatform()) {
        return null
    }

    return <div className="h-[50px] w-full" aria-label="Ad banner" />
}
