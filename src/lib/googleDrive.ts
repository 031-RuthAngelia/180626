// Google Drive Integration Utilities for PKL Connect Lite

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
}

// Check if Client ID is configured
export const isGoogleClientConfigured = (): boolean => {
  const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID;
  return typeof clientId === 'string' && clientId.trim().length > 0;
};

// Generate standard Implicit OAuth URL for Google Drive scopes
export const getGoogleAuthUrl = (): string => {
  const clientId = (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || 'DEMO_CLIENT_ID';
  const redirectUri = encodeURIComponent(window.location.origin);
  const scopes = encodeURIComponent([
    'https://www.googleapis.com/auth/drive.readonly',
    'https://www.googleapis.com/auth/drive.file'
  ].join(' '));
  
  return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=token&scope=${scopes}&prompt=select_account`;
};

// Real Google Drive Files fetching
export const fetchGoogleDriveFiles = async (token: string): Promise<DriveFile[]> => {
  if (!isGoogleClientConfigured() || token === 'DEMO_TOKEN') {
    // Return realistic mock files in Demo Mode for a smoother trial experience
    return getMockDriveFiles();
  }

  try {
    // Query files that are PDF, Word, or plain text
    const query = encodeURIComponent("mimeType = 'application/pdf' or mimeType = 'application/vnd.google-apps.document' or mimeType = 'application/msword' or mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' or mimeType = 'text/plain'");
    const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id,name,mimeType,size,modifiedTime,webViewLink)&pageSize=25`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google API returned error: ${response.status} - ${errText}`);
    }

    const data = await response.json();
    return (data.files || []).map((file: any) => ({
      id: file.id,
      name: file.name,
      mimeType: file.mimeType,
      size: file.size ? formatBytes(parseInt(file.size)) : 'N/A',
      modifiedTime: file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString('id-ID') : 'Baru-baru ini',
      webViewLink: file.webViewLink
    }));
  } catch (error) {
    console.error('Error fetching Google Drive files:', error);
    throw error;
  }
};

// Real Google Drive File Upload (Multipart Upload)
export const uploadFileToGoogleDrive = async (
  token: string, 
  filename: string, 
  csvData: string
): Promise<{ id: string; webViewLink?: string }> => {
  if (!isGoogleClientConfigured() || token === 'DEMO_TOKEN') {
    // Simulate successful export
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: `demo-file-${Math.random().toString(36).substr(2, 9)}`,
          webViewLink: 'https://drive.google.com'
        });
      }, 1500);
    });
  }

  try {
    const metadata = {
      name: filename,
      mimeType: 'text/csv'
    };

    const fileContent = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const formData = new FormData();
    formData.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    formData.append('file', fileContent);

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Google upload failed: ${response.status} - ${errText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error exporting data to Google Drive:', error);
    throw error;
  }
};

// Format bytes into readable formats
function formatBytes(bytes: number, decimals = 1) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Realistic mock file lists for high-quality developer demo preview
export const getMockDriveFiles = (): DriveFile[] => [
  {
    id: 'mock-pdf-1',
    name: 'CV_Ahmad_Fauzi_RPL_2026.pdf',
    mimeType: 'application/pdf',
    size: '2.4 MB',
    modifiedTime: '12/06/2026',
    webViewLink: 'https://drive.google.com'
  },
  {
    id: 'mock-pdf-2',
    name: 'Portofolio_Web_Developer_Ahmad.pdf',
    mimeType: 'application/pdf',
    size: '4.8 MB',
    modifiedTime: '14/06/2026',
    webViewLink: 'https://drive.google.com'
  },
  {
    id: 'mock-doc-1',
    name: 'Surat_Pernyataan_Orang_Tua_PKL.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: '112 KB',
    modifiedTime: '10/06/2026',
    webViewLink: 'https://drive.google.com'
  },
  {
    id: 'mock-pdf-3',
    name: 'Sertifikat_Uji_Kompetensi_BNSP.pdf',
    mimeType: 'application/pdf',
    size: '1.2 MB',
    modifiedTime: '05/06/2026',
    webViewLink: 'https://drive.google.com'
  },
  {
    id: 'mock-txt-1',
    name: 'Link_Github_dan_Demo_Projek.txt',
    mimeType: 'text/plain',
    size: '4 KB',
    modifiedTime: '15/06/2026',
    webViewLink: 'https://drive.google.com'
  }
];
