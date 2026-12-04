// App entry. Registers the Android home-screen widget's headless handler, then
// hands over to expo-router. (The web build never runs the Android branch.)
import { Platform } from 'react-native';

if (Platform.OS === 'android') {
  const { registerWidgetTaskHandler } = require('react-native-android-widget');
  const { widgetTaskHandler } = require('./src/widget/handler');
  registerWidgetTaskHandler(widgetTaskHandler);
}

import 'expo-router/entry';
