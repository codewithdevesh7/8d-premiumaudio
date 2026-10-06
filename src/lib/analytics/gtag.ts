// Google Analytics 4 (GA4) Event Dispatcher & Configuration

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-0W56M0GXWS';

declare global {
  interface Window {
    gtag?: (
      command: 'config' | 'event' | 'js' | 'set',
      targetId: string | Date,
      params?: Record<string, unknown>
    ) => void;
    dataLayer?: unknown[];
  }
}

// Track page views
export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag && GA_TRACKING_ID) {
    window.gtag('config', GA_TRACKING_ID, {
      page_path: url,
    });
  }
};

// Generic event tracking helper
export const trackEvent = (
  action: string,
  params: Record<string, unknown> = {}
) => {
  if (typeof window !== 'undefined' && window.gtag && GA_TRACKING_ID) {
    try {
      window.gtag('event', action, params);
    } catch {
      // Ignore analytics failures safely
    }
  }
};

// Specialized custom events for 8D audio engine
export const trackAudioUpload = (name: string, size: number, type: string) => {
  trackEvent('audio_upload', {
    event_category: 'Audio',
    file_name: name,
    file_size_bytes: size,
    audio_type: type,
  });
};

export const trackDemoSelect = (trackName: string) => {
  trackEvent('demo_track_select', {
    event_category: 'Audio',
    demo_name: trackName,
  });
};

export const trackPresetSelect = (presetId: string, category: string) => {
  trackEvent('preset_select', {
    event_category: 'Spatial_8D',
    preset_id: presetId,
    category: category,
  });
};

export const trackPlayback = (action: 'play' | 'pause' | 'skip_back' | 'skip_forward' | 'seek') => {
  trackEvent('playback_action', {
    event_category: 'Player',
    action_type: action,
  });
};

export const trackAudioExport = (format: string, presetId: string, trackTitle: string) => {
  trackEvent('audio_export', {
    event_category: 'Conversion',
    format: format,
    preset_id: presetId,
    track_title: trackTitle,
  });
};

export const trackParamAdjustment = (param: string, value: number) => {
  trackEvent('param_adjust', {
    event_category: 'Controls',
    parameter_name: param,
    value: value,
  });
};
