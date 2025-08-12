import { Injectable } from '@angular/core';
import {CoreWaterResourceArea} from "../schema/core-water-resource-area";
import {CrudService} from "./crud.service";
import {ApiService} from "./api.service";

@Injectable({
  providedIn: 'root'
})
export class CoreWaterResourceAreaService extends CrudService<CoreWaterResourceArea> {
  constructor(apiService: ApiService) {
    super(apiService, '/water-resource-areas', 'id');
  }
  
  /**
   * Get water resource areas in chunks to handle large data
   * @returns Promise with all water resource areas loaded in chunks
   */
  getAllInChunks(chunkSize: number = 25): Promise<CoreWaterResourceArea[]> {
    return new Promise(async (resolve, reject) => {
      try {
        let allData: CoreWaterResourceArea[] = [];
        let page = 0;
        let hasMore = true;
        
        while (hasMore) {
          // Backend limits to 25 records per request
          const actualChunkSize = Math.min(chunkSize, 25);
          const chunk = await this.apiService.get<any[]>(`${this.path}?page=${page}&limit=${actualChunkSize}`);
          console.log(`Fetched page ${page}, got ${chunk?.length || 0} records`);
          if (chunk && chunk.length > 0) {
            allData = [...allData, ...chunk];
            page++;
          } else {
            hasMore = false;
          }
        }
        
        resolve(allData);
      } catch (error) {
        reject(error);
      }
    });
  }
}
