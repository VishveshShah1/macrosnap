// PublikSignIn.tsx — Sign in with publik inside the app: publik's sign-in page in a full-screen web view. No browser opens.
import { useRef } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { isEmbedDoneUrl } from "./publik";

/** onEnd("done"): the page loaded /embed/done. onEnd("closed"): the person tapped Close, or the Android back button. */
export function PublikSignIn({ url, onEnd }: { url: string; onEnd: (result: "done" | "closed") => void }) {
  const ended = useRef(false);
  const end = (result: "done" | "closed") => { if (!ended.current) { ended.current = true; onEnd(result); } };
  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={() => end("closed")}>
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <View style={{ flexDirection: "row", justifyContent: "flex-end", paddingHorizontal: 8 }}>
          <Pressable accessibilityRole="button" onPress={() => end("closed")} style={{ padding: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: "600" }}>Close</Text>
          </Pressable>
        </View>
        <WebView
          source={{ uri: url }}
          incognito // a store in memory only: no cookie or session of publik stays on the phone
          sharedCookiesEnabled={false}
          setSupportMultipleWindows={false} // Android: a link that asks for a new window loads in this view, never in another app
          originWhitelist={["*"]} // every URL goes to onShouldStartLoadWithRequest; the library opens a URL outside this list in another app
          onShouldStartLoadWithRequest={(request) => request.url.startsWith("https://")} // https only; a refused URL goes nowhere
          onNavigationStateChange={(nav) => { if (!nav.loading && isEmbedDoneUrl(nav.url)) end("done"); }}
        />
      </SafeAreaView>
    </Modal>
  );
}
