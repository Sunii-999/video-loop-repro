import React, { useRef, useState } from "react";
import { View, StyleSheet, Text, Pressable } from "react-native";
import {
  Video,
  ResizeMode,
  AVPlaybackStatus,
  AVPlaybackStatusSuccess,
} from "expo-av";

export default function App() {
  const videoRef = useRef<Video | null>(null);
  const [restarting, setRestarting] = useState<boolean>(false);

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus): void => {
    const cStatus = status as AVPlaybackStatusSuccess;

    if (!restarting && cStatus.isLoaded && cStatus.durationMillis) {
      const remaining = cStatus.durationMillis - cStatus.positionMillis;

      if (remaining <= 500) {
        videoRef.current?.setPositionAsync(0);
        videoRef.current?.playAsync();
      }
    }
  };

  const restartVideo = async (): Promise<void> => {
    if (!videoRef.current) return;

    try {
      setRestarting(true);
      await videoRef.current.stopAsync();
      await videoRef.current.unloadAsync();
      await videoRef.current.loadAsync(
        require("./assets/video.mp4"),
        { shouldPlay: true, isMuted: true },
        false
      );
      await videoRef.current.playAsync();
    } finally {
      setRestarting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Video
        ref={videoRef}
        style={styles.video}
        source={require("./assets/video.mp4")}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isMuted
        onPlaybackStatusUpdate={onPlaybackStatusUpdate}
      />

      <Pressable style={styles.button} onPress={restartVideo}>
        <Text style={styles.text}>Restart Video</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  video: {
    width: "100%",
    height: "80%",
  },
  button: {
    padding: 20,
    backgroundColor: "#222",
    alignItems: "center",
  },
  text: {
    color: "#fff",
  },
});
