import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useState } from "react";
import {
  ActivityIndicator,
  Button,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";

export default function App() {
  const [location, setLocation] = useState(null);
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const getLocation = async () => {
    setErrorMsg("");
    setLoading(true);

    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      setErrorMsg("Location permission was denied. Please allow location access.");
      setLoading(false);
      return;
    }

    try {
      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation.coords);
    } catch (error) {
      setErrorMsg("Could not get your location. Please try again.");
    }

    setLoading(false);
  };

  const pickImage = async () => {
    setErrorMsg("");

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      setErrorMsg("Photo library permission was denied.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Photo Location Journal</Text>

      <Text style={styles.description}>
        This app lets the user get their real GPS location and choose a photo
        from their phone to create a simple travel journal entry.
      </Text>

      <Button title="Get My Location" onPress={getLocation} />

      <View style={styles.space} />

      <Button title="Pick a Photo" onPress={pickImage} />

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" />
          <Text>Loading device data...</Text>
        </View>
      )}

      {errorMsg !== "" && <Text style={styles.error}>{errorMsg}</Text>}

      {location && (
        <View style={styles.section}>
          <Text style={styles.subtitle}>Current Location</Text>
          <Text>Latitude: {location.latitude}</Text>
          <Text>Longitude: {location.longitude}</Text>

          <MapView
            style={styles.map}
            initialRegion={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}
          >
            <Marker
              coordinate={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              title="You are here"
            />
          </MapView>
        </View>
      )}

      {image && (
        <View style={styles.section}>
          <Text style={styles.subtitle}>Selected Photo</Text>
          <Image source={{ uri: image }} style={styles.image} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 25,
    alignItems: "center",
    backgroundColor: "#f4f4f4",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 40,
    marginBottom: 10,
    textAlign: "center",
  },
  description: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 25,
  },
  space: {
    height: 15,
  },
  loadingBox: {
    marginTop: 20,
    alignItems: "center",
  },
  error: {
    marginTop: 20,
    color: "red",
    fontSize: 16,
    textAlign: "center",
  },
  section: {
    marginTop: 25,
    width: "100%",
    alignItems: "center",
  },
  subtitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
  },
  map: {
    width: "100%",
    height: 250,
    marginTop: 15,
  },
  image: {
    width: 250,
    height: 250,
    borderRadius: 15,
    marginTop: 10,
  },
});