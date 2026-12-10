/**
 * map.js
 * High-performance, Hardware-Accelerated Vector Map integration for Halle Cafes.
 * Powered by MapLibre GL JS + OpenFreeMap Dark Style (100% Keyless, Zero Cost, WebGL 60fps).
 */

function isWebGLSupported() {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    if (!canvas || typeof canvas.getContext !== 'function') return false;
    return Boolean(
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

export class CafeMap {
  constructor(containerId, onSelectCafe) {
    this.containerId = containerId;
    this.onSelectCafe = onSelectCafe;
    this.map = null;
    this.markers = new Map();
    this.userMarker = null;
    this.userCoords = null;
    this.selectedId = null;
    this.isLoaded = false;
    this.isAvailable = false;
    this.currentCafes = [];
    this.currentStore = null;
  }

  renderFallback(reason = 'WebGL is unavailable in this browser.') {
    this.map = null;
    this.isLoaded = false;
    this.isAvailable = false;

    if (typeof document === 'undefined') return;
    const container = document.getElementById(this.containerId);
    if (!container) return;

    const mapView = typeof container.closest === 'function'
      ? container.closest('#map-view-container')
      : null;
    if (mapView && mapView.classList) {
      mapView.classList.add('map-unavailable');
    }

    container.innerHTML = `
      <div class="map-fallback-notice" role="status">
        <div class="map-fallback-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
            <line x1="8" y1="2" x2="8" y2="18"></line>
            <line x1="16" y1="6" x2="16" y2="22"></line>
          </svg>
        </div>
        <h3 class="map-fallback-title">Interactive map unavailable</h3>
        <p class="map-fallback-text">
          ${reason} Browse all cafes, filter by status, and open walking directions from the directory list.
        </p>
      </div>
    `;
  }

  init(center = [11.9680, 51.4855], zoom = 14.2) {
    if (typeof maplibregl === 'undefined') {
      console.warn('MapLibre GL JS is not loaded; falling back to list-only mode.');
      this.renderFallback('Map library could not be loaded.');
      return false;
    }

    if (!isWebGLSupported()) {
      console.warn('WebGL is not available; falling back to list-only mode.');
      this.renderFallback('WebGL is disabled or unsupported in this browser.');
      return false;
    }

    try {
      // Initialize MapLibre GL with OpenFreeMap Fiord style (rich dark slate with clear roads & water)
      this.map = new maplibregl.Map({
        container: this.containerId,
        style: 'https://tiles.openfreemap.org/styles/fiord',
        center: center, // [lng, lat] in MapLibre
        zoom: zoom,
        pitch: 0, // Clean 2D top-down cartographic view
        bearing: 0,
        antialias: true,
        attributionControl: true
      });

      // Navigation Controls (Zoom +/- and Compass Pitch Reset)
      this.map.addControl(
        new maplibregl.NavigationControl({
          showCompass: true,
          showZoom: true,
          visualizePitch: true
        }),
        'bottom-right'
      );

      this.isAvailable = true;
    } catch (err) {
      console.warn('MapLibre GL failed to initialize; falling back to list-only mode:', err);
      this.renderFallback('WebGL could not be initialized in this browser.');
      return false;
    }

    const setupBuildingsLayer = () => {
      try {
        if (!this.map || !this.map.getSource('openmaptiles') || this.map.getLayer('3d-buildings-extrude')) return;
        const layers = this.map.getStyle().layers || [];
        const labelLayer = layers.find(l => l.type === 'symbol' && l.layout && l.layout['text-field']);
        const labelLayerId = labelLayer ? labelLayer.id : undefined;

        this.map.addLayer({
          id: '3d-buildings-extrude',
          source: 'openmaptiles',
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 14,
          paint: {
            'fill-extrusion-color': '#1e1e2e',
            'fill-extrusion-height': ['get', 'render_height'],
            'fill-extrusion-base': ['get', 'render_min_height'],
            'fill-extrusion-opacity': 0.6
          }
        }, labelLayerId);
      } catch (err) {
        // Safe fallback if vector source doesn't support 3D extrusions
      }
    };

    this.map.on('load', () => {
      this.isLoaded = true;
      setupBuildingsLayer();

      // Re-render pending markers if dataset was passed before map finish load
      if (this.currentCafes.length > 0 && this.currentStore) {
        this.renderMarkers(this.currentCafes, this.currentStore);
      }
    });

    this.map.on('style.load', () => {
      setupBuildingsLayer();
    });

    return true;
  }

  setMapStyle(styleName) {
    if (!this.map) return;
    const styleUrl = styleName === 'liberty'
      ? 'https://tiles.openfreemap.org/styles/liberty'
      : 'https://tiles.openfreemap.org/styles/fiord';
    this.map.setStyle(styleUrl);
  }

  createPinElement(cafe, isVisited, isSelected) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `cafe-marker-wrap maplibregl-marker ${isSelected ? 'is-selected' : ''} ${isVisited ? 'is-visited' : ''}`;
    el.setAttribute('data-id', cafe.id);
    el.setAttribute('aria-label', `${cafe.name} (${cafe.neighborhood})`);
    el.style.cursor = 'pointer';

    el.innerHTML = `
      <span class="marker-pulse-halo ${isSelected ? 'active' : ''}" aria-hidden="true"></span>
      <span class="custom-marker-badge" aria-hidden="true">
        <svg class="marker-coffee-svg" viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
          <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
          <line x1="6" y1="1" x2="6" y2="4"></line>
          <line x1="10" y1="1" x2="10" y2="4"></line>
          <line x1="14" y1="1" x2="14" y2="4"></line>
        </svg>
        <span class="marker-visited-badge" aria-hidden="true" title="Visited">
          <svg viewBox="0 0 12 12" width="7" height="7" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="2 6 4.5 8.5 10 3"></polyline>
          </svg>
        </span>
      </span>
    `;

    return el;
  }

  renderMarkers(cafes, store) {
    this.currentCafes = cafes;
    this.currentStore = store;
    if (!this.map) return;

    const currentIds = new Set(cafes.map(c => c.id));

    // Remove obsolete markers
    for (const [id, marker] of this.markers.entries()) {
      if (!currentIds.has(id)) {
        marker.remove();
        this.markers.delete(id);
      }
    }

    // Add or update markers
    for (const cafe of cafes) {
      const userData = store.get(cafe.id);
      const isVisited = userData.visited;
      const isSelected = cafe.id === this.selectedId;

      if (this.markers.has(cafe.id)) {
        const marker = this.markers.get(cafe.id);
        const el = marker.getElement();
        if (el) {
          el.className = `cafe-marker-wrap maplibregl-marker ${isSelected ? 'is-selected' : ''} ${isVisited ? 'is-visited' : ''}`;
          const halo = el.querySelector('.marker-pulse-halo');
          if (halo) {
            halo.className = `marker-pulse-halo ${isSelected ? 'active' : ''}`;
          }
        }
      } else {
        const el = this.createPinElement(cafe, isVisited, isSelected);

        const handleSelect = (e) => {
          if (e) e.stopPropagation();
          this.selectCafe(cafe.id);
          if (this.onSelectCafe) {
            this.onSelectCafe(cafe);
          }
        };

        el.addEventListener('click', handleSelect);

        // MapLibre Marker instance
        const marker = new maplibregl.Marker({
          element: el,
          anchor: 'center'
        })
          .setLngLat([cafe.lon, cafe.lat])
          .addTo(this.map);

        this.markers.set(cafe.id, marker);
      }
    }
  }

  selectCafe(cafeId, panTo = true) {
    this.selectedId = cafeId;

    // Update active visual state across all markers
    for (const [id, marker] of this.markers.entries()) {
      const el = marker.getElement();
      if (!el) continue;
      const isSelected = id === cafeId;
      const halo = el.querySelector('.marker-pulse-halo');
      if (isSelected) {
        el.classList.add('is-selected');
        if (halo) halo.classList.add('active');
        el.style.zIndex = '999';
      } else {
        el.classList.remove('is-selected');
        if (halo) halo.classList.remove('active');
        el.style.zIndex = '';
      }
    }

    const targetMarker = this.markers.get(cafeId);
    if (targetMarker && panTo && this.map) {
      const lngLat = targetMarker.getLngLat();
      this.map.easeTo({
        center: [lngLat.lng, lngLat.lat],
        zoom: Math.max(this.map.getZoom(), 15.5),
        duration: 800
      });
    }
  }

  setUserLocation(coords) {
    this.userCoords = coords;
    if (!this.map) return;

    const lngLat = [coords.longitude, coords.latitude];

    if (this.userMarker) {
      this.userMarker.setLngLat(lngLat);
    } else {
      const el = document.createElement('div');
      el.className = 'user-marker-wrap maplibregl-marker';
      el.innerHTML = `
        <div class="user-pulse-marker">
          <div class="pulse-ring"></div>
          <div class="pulse-dot"></div>
        </div>
      `;
      this.userMarker = new maplibregl.Marker({
        element: el,
        anchor: 'center'
      })
        .setLngLat(lngLat)
        .addTo(this.map);
    }

    this.map.flyTo({
      center: lngLat,
      zoom: 15.5,
      duration: 1200
    });
  }

  flyTo(options) {
    if (this.map) {
      this.map.flyTo(options);
    }
  }

  resize() {
    if (this.map) {
      this.map.resize();
    }
  }

  invalidateSize() {
    this.resize();
  }
}

/**
 * Calculates straight line distance in meters between two lat/lon points
 */
export function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Human friendly walking distance string (e.g. "450 m • 6 min walk")
 */
export function formatWalkDistance(meters) {
  if (meters == null) return null;
  const mins = Math.max(1, Math.round(meters / 80)); // ~80m per min walking pace
  if (meters < 1000) {
    return `${meters} m • ${mins} min walk`;
  }
  const km = (meters / 1000).toFixed(1);
  return `${km} km • ${mins} min walk`;
}
