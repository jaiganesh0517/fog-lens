export function emptyLocation() {
  return {
    name: "",
    latitude: "",
    longitude: "",
  };
}

export function coordinatesOf(location) {
  if (
    location?.latitude == null ||
    location?.longitude == null ||
    String(location.latitude).trim() === "" ||
    String(location.longitude).trim() === ""
  ) {
    return null;
  }

  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return {
    latitude,
    longitude,
  };
}

export function locationLabel(location) {
  if (location?.name) {
    return location.name;
  }

  const coordinates = coordinatesOf(location);

  if (!coordinates) return "";

  return `${coordinates.latitude.toFixed(4)}, ${coordinates.longitude.toFixed(4)}`;
}

export function shelterCoordinates(shelter) {
  return coordinatesOf({
    latitude: shelter?.latitude ?? shelter?.lat,
    longitude:
      shelter?.longitude ??
      shelter?.lon ??
      shelter?.lng,
  });
}

export function routeLatLngs(result) {
  const coordinates = result?.geometry?.coordinates;

  if (!Array.isArray(coordinates)) {
    return [];
  }

  return coordinates.flatMap((point) => {
    if (!Array.isArray(point)) return [];

    const location = coordinatesOf({
      longitude: point[0],
      latitude: point[1],
    });

    return location
      ? [[location.latitude, location.longitude]]
      : [];
  });
}