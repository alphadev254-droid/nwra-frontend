import {AfterViewInit, ChangeDetectorRef, Component, OnInit} from '@angular/core';
import decode from 'decode-base64';
import {CoreWaterResourceAreaService} from "../../../shared/services/core-water-resource-area.service";

import * as L from "leaflet";
import {CoreWaterResourceUnitService} from "../../../shared/services/core-water-resource-unit.service";
import {COMMON_MODULES} from "../../../custom-material/custom-material.module";
import {LocationService} from "../../../shared/services/location.service";
import {NotificationService} from "../../../shared/services/notification.service";
import {Clipboard} from '@angular/cdk/clipboard';
import {GeoJSON, icon} from "leaflet";
// import * as console from "node:console";
// import {window} from "rxjs";
import {SpinnerService} from "../../../shared/services/spinner.service";
import * as utm from 'utm';

@Component({
  selector: 'app-custom-map',
  standalone: true,
  imports: [
    COMMON_MODULES

  ],
  templateUrl: './custom-map.component.html',
  styleUrl: './custom-map.component.scss'
})
export class CustomMapComponent implements OnInit, AfterViewInit {
  showSpinner: boolean = false;
  private map!: L.Map
  markers: L.Marker[] = [
    L.marker([-13.9626121, 33.7741195]) // Lilongwe, Malawi
  ];
  wra: GeoJSON.Feature[];
  zoom: number = 7;
  center = [];
  areaMode: boolean = true;
  wraName: string;


  constructor(private wruService: CoreWaterResourceUnitService, private wraService: CoreWaterResourceAreaService, private locationService: LocationService,
              private notificationService: NotificationService, private clipboard: Clipboard, public spinnerService: SpinnerService,private changeDetectorRef: ChangeDetectorRef,) {
  }

  ngOnInit(): void {
    this.spinnerService.visibility.subscribe( (res) => {
      this.showSpinner = res;
      this.changeDetectorRef.detectChanges();
    });
    this.getWRA().then( () => {});
  }
  async getWRA() {
    this.areaMode = true;
    this.wraName = "Loading water resource areas...";
    this.spinnerService.show();
    
    await this.locationService.getPosition().then(pos => {
      this.center = [pos.lat, pos.lng]
    });
    if (this.center.length == 0) {
      // Center LL if user location not detectable
      this.center = [-13.9626121, 33.7741195]
    }
    
    try {
      // Fetch all records at once using the 'all' parameter
      const data = await this.wraService.apiService.get(`${this.wraService.path}?all=true`);
      this.zoom = 7;
      this.transformData(data);
      this.spinnerService.hide();
    } catch (error) {
      this.spinnerService.hide();
      this.notificationService.error('Error', 'Failed to load water resource areas. Please try again later.');
      console.error('Error loading water resource areas:', error);
    }
  }
  createMap(): void {
    if(this.map) {
      this.map.remove();
    }
    // setTimeout( () => {
      this.map = L.map("map", {
        center: L.latLng(this.center[0], this.center[1]),
        zoom: this.zoom
      });
    // the marker gets it's position from map.getCenter()
    const ICON = icon({
      iconUrl: "marker-icon.png",
      iconSize: [32, 32],
    })
    const marker = L.marker(this.map.getCenter()).addTo(this.map)
      .setIcon(ICON)
      .bindPopup("Your position")
      .openPopup();

      const openStreetLayer = new    L.TileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        minZoom: 3,
          maxZoom: 18,
        attribution: '<a href="http://www.openstreetmap.org/copyright">OpenStreetMap</a> '
    });
    openStreetLayer.addTo(this.map);
    // this.centerMap();
      this.wra.forEach( x => {
        // console.log(x);
        L.geoJSON(x
          , {
            onEachFeature: this.onEachFeature,
            style: this.style
          }
          )
          .on('click', (e: any) => {
            // alert(e.latlng)
            this.center = [e.latlng.lat,e.latlng.lng];
            this.zoom = 9;
            // console.log(e.sourceTarget.feature);
            if(this.areaMode)
            {
              // Only if area mode, we can get units
              this.wruService.getByArea(e.sourceTarget.feature.id).then(res => {
                this.areaMode = false;
                this.wraName="Water resource units for area "+e.sourceTarget.feature.properties?.Name;
                this.transformData(res);
              });
            } else {
              this.copyCoordinate();
            }
          }
        )
          .addTo(this.map);
      })
    // }, 3000);

  }

  // private centerMap() {
  //   // Create a boundary based on the markers
  //   const bounds = L.latLngBounds(this.markers.map(marker => marker.getLatLng()));
  //
  //   // Fit the map into the boundary
  //   this.map.fitBounds(bounds);
  // }

  onEachFeature(feature: any, layer: any) {
    // does this feature have a property named popupContent?
    if (feature.properties) {
      // Try to get the most descriptive name available
      const displayName = feature.properties.Name || 
                         feature.properties.name || 
                         feature.properties.NAME || 
                         feature.properties.location || 
                         feature.properties.area_name || 
                         `Water Resource Area ${feature.id}`;
      
      // Create a more detailed popup with multiple properties
      let popupContent = `<strong>${displayName}</strong>`;
      
      // Add additional properties if they exist
      if (feature.properties.description) {
        popupContent += `<br><em>${feature.properties.description}</em>`;
      }
      if (feature.properties.district) {
        popupContent += `<br>District: ${feature.properties.district}`;
      }
      if (feature.properties.region) {
        popupContent += `<br>Region: ${feature.properties.region}`;
      }
      if (feature.properties.area) {
        popupContent += `<br>Area: ${feature.properties.area}`;
      }
      
      layer.bindPopup(popupContent);
      layer.bindTooltip(displayName.toString(), { permanent: true, className: 'area-tooltip' });
    }
  }
  style(feature: any) {
      const val = parseInt(feature.properties?.Name, 10);
      // console.log(val)
      switch (true) {
        // case (val<=10): return {color: "#ff0000"};
        // case val>10:   return {color: "#00FF00"};
        // default: return {color: "#0000ff", fillColor: '#3399FF', weight: 2, opacity: 1, dashArray: '3', fillOpacity: 0.7};
        default: return {color: "#0000ff", fillColor: '#3399FF', weight: 2, opacity: 1, dashArray: '3', fillOpacity: 0.4};
      }
  }

  wraClick(e: any) {
    console.log(e.sourceTarget.feature);
  }

  private transformData(res: any) {
    this.wra = (res || []).map(it => {
      let obj = {} as any;
      obj.id = it.id;
      obj.type = it.geoType;
      obj.geometry = JSON.parse(new TextDecoder().decode(decode(it.geoGeometry))) as any;
      obj.properties = JSON.parse(new TextDecoder().decode(decode(it.geoProperty))) as any;
      
      // Debug: log the first few properties to see what's available
      // if (this.wra.length < 3) {
        console.log(`Area ${obj.id} properties:`, obj.properties);
      // }
      
      return obj;
    });
    
    // Update the title to show progress
    this.wraName = `Water resource areas (${this.wra.length} loaded)`;
    
    // Update the map with current data
    this.createMap();
  }

  copyCoordinate() {
    const lat = this.center[0];
    const lng = this.center[1];
    const latLongPoints: string = `${lat}, ${lng}`;
    
    // Convert to UTM coordinates
    const utmCoords = utm.fromLatLon(lat, lng);
    const utmPoints: string = `${utmCoords.easting.toFixed(2)}, ${utmCoords.northing.toFixed(2)} (Zone ${utmCoords.zoneNum}${utmCoords.zoneLetter})`;
    
    // Create combined coordinate information
    const coordinateInfo = `<strong>Lat/Long:</strong> ${latLongPoints}<br><strong>UTM:</strong> ${utmPoints}`;
    
    // Check if opened from another window (form)
    if (window.opener && !window.opener.closed) {
      // Auto-fill form fields in parent window
      this.fillParentFormFields(utmPoints, latLongPoints);
    } else {
      // Fallback to copy/paste functionality
      this.showCopyOptions(coordinateInfo, latLongPoints, utmPoints);
    }
  }

  private fillParentFormFields(utmPoints: string, latLongPoints: string) {
    try {
      const parentDocument = window.opener.document;
      
      // Try to find UTM coordinate fields by common names
      const utmFieldNames = [
        'locationCoordinates',
        'waterSourceCoordinates', 
        'gpsCoordinates'
      ];
      
      let fieldFilled = false;
      
      for (const fieldName of utmFieldNames) {
        const field = parentDocument.querySelector(`[name="${fieldName}"]`) as HTMLInputElement;
        if (field) {
          field.value = utmPoints;
          // Trigger change event to update Angular form
          field.dispatchEvent(new Event('input', { bubbles: true }));
          field.dispatchEvent(new Event('change', { bubbles: true }));
          fieldFilled = true;
          break;
        }
      }
      
      if (fieldFilled) {
        this.notificationService.coreInformation("Coordinates Set", "UTM coordinates have been automatically filled in the form.")
          .then(() => {
            window.close();
          });
      } else {
        // If no UTM field found, show copy options
        this.showCopyOptions(`<strong>Lat/Long:</strong> ${latLongPoints}<br><strong>UTM:</strong> ${utmPoints}`, latLongPoints, utmPoints);
      }
    } catch (error) {
      console.error('Error filling parent form fields:', error);
      // Fallback to copy options
      this.showCopyOptions(`<strong>Lat/Long:</strong> ${latLongPoints}<br><strong>UTM:</strong> ${utmPoints}`, latLongPoints, utmPoints);
    }
  }

  private showCopyOptions(coordinateInfo: string, latLongPoints: string, utmPoints: string) {
    // Only show Copy Lat/Long option
    this.notificationService.coreConfirm("Copy coordinates", `<strong>Lat/Long:</strong> ${latLongPoints}`, ["Copy Lat/Long"]).then( choice => {
      if(choice === true) {
        // Copy Lat/Long (only option)
        this.clipboard.copy(latLongPoints);
        this.notificationService.coreInformation("LAT/LNG info", "Latitude/Longitude coordinates copied to clipboard.<br>First number is LAT and the second number is LNG")
          .then(() => {
            window.close();
          });
      }
      // UTM copy functionality commented out
      // } else {
      //   // Copy UTM (second option selected)
      //   this.clipboard.copy(utmPoints);
      //   this.notificationService.coreInformation("UTM info", "UTM coordinates copied to clipboard.<br>Format: Easting, Northing (Zone)")
      //     .then(() => {
      //       window.close();
      //     });
      // }
    });
  }

  ngAfterViewInit(): void {
    this.changeDetectorRef.detectChanges();
  }
}
