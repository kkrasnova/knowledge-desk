import crypto from 'crypto';
import { MetaRepository } from './storage/meta.repo';
import { FileSystemRepository } from './storage/fs.repo';
import { Material, SyncRequest, SyncResponse } from './types';

export class SyncService {
  private metaRepo: MetaRepository;
  private fsRepo: FileSystemRepository;

  constructor() {
    this.metaRepo = new MetaRepository();
    this.fsRepo = new FileSystemRepository();
  }

  /**
   * Calculate checksum for a file
   */
  private calculateChecksum(buffer: Buffer): string {
    return crypto.createHash('md5').update(buffer).digest('hex');
  }

  /**
   * Get remote materials with checksums
   */
  getRemoteMaterials(): Array<{ name: string; checksum: string; material: Material }> {
    const materials = this.metaRepo.getAll();
    return materials.map(material => {
      const buffer = this.fsRepo.getFile(material.id, material.ext);
      const checksum = buffer ? this.calculateChecksum(buffer) : '';
      return {
        name: material.name,
        checksum,
        material
      };
    });
  }

  /**
   * Compare local and remote files to determine sync actions
   */
  compareFiles(localFiles: Array<{ name: string; checksum: string }>): SyncResponse {
    const remoteFiles = this.getRemoteMaterials();
    const toUpload: string[] = [];
    const toDownload: string[] = [];
    const conflicts: Array<{ name: string; remoteChecksum?: string; localChecksum: string }> = [];

    // Create maps for easier lookup
    const localMap = new Map(localFiles.map(f => [f.name, f]));
    const remoteMap = new Map(remoteFiles.map(f => [f.name, f]));

    // Check for files to upload (local has newer version)
    for (const [name, localFile] of localMap) {
      const remoteFile = remoteMap.get(name);
      
      if (!remoteFile) {
        // File exists only locally
        toUpload.push(name);
      } else if (localFile.checksum !== remoteFile.checksum) {
        // Files differ - check timestamps to determine which is newer
        const localMaterial = this.findMaterialByName(name);
        const remoteMaterial = remoteFile.material;
        
        if (localMaterial && new Date(localMaterial.modifiedAt) > new Date(remoteMaterial.modifiedAt)) {
          toUpload.push(name);
        } else if (localMaterial && new Date(remoteMaterial.modifiedAt) > new Date(localMaterial.modifiedAt)) {
          toDownload.push(name);
        } else {
          // Same timestamp - conflict
          conflicts.push({
            name,
            remoteChecksum: remoteFile.checksum,
            localChecksum: localFile.checksum
          });
        }
      }
    }

    // Check for files to download (remote has newer version)
    for (const [name, remoteFile] of remoteMap) {
      const localFile = localMap.get(name);
      
      if (!localFile) {
        // File exists only remotely
        toDownload.push(name);
      }
    }

    return {
      toUpload,
      toDownload,
      conflicts: conflicts.length > 0 ? conflicts : undefined
    };
  }

  /**
   * Find material by name (helper method)
   */
  private findMaterialByName(name: string): Material | undefined {
    try {
      return this.metaRepo.getAll().find(m => m.name === name);
    } catch (error) {
      // Return undefined if metaRepo is not available (e.g., in tests)
      return undefined;
    }
  }

  /**
   * Sync specific file by name
   */
  async syncFile(fileName: string, action: 'upload' | 'download'): Promise<boolean> {
    try {
      if (action === 'upload') {
        // Implementation for uploading file
        // This would typically involve reading from local storage and uploading to remote
        return true;
      } else if (action === 'download') {
        // Implementation for downloading file
        // This would typically involve downloading from remote and saving locally
        return true;
      }
      return false;
    } catch (error) {
      console.error(`Error syncing file ${fileName}:`, error);
      return false;
    }
  }

  /**
   * Get sync status for all materials
   */
  getSyncStatus(): { total: number; synced: number; conflicts: number; pending: number } {
    const materials = this.metaRepo.getAll();
    const total = materials.length;
    let synced = 0;
    let conflicts = 0;
    let pending = 0;

    // Simple status calculation - in real implementation this would be more sophisticated
    materials.forEach(material => {
      const buffer = this.fsRepo.getFile(material.id, material.ext);
      if (buffer) {
        synced++;
      } else {
        pending++;
      }
    });

    return { total, synced, conflicts, pending };
  }
}
