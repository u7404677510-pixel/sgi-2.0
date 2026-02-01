'use client';

import { pdf } from '@react-pdf/renderer';
import { Intervention, Artisan, SocieteJoel } from '@/types';
import { DevisGlobal, FactureArtisan, FactureMateriel, FactureFrais } from './templates';

interface GeneratePDFsParams {
  intervention: Intervention;
  artisan: Artisan;
  joelInfo: SocieteJoel;
}

interface GeneratedPDF {
  name: string;
  blob: Blob;
}

export async function generateAllPDFs({ intervention, artisan, joelInfo }: GeneratePDFsParams): Promise<GeneratedPDF[]> {
  const baseNumber = intervention.numero_devis.replace('DEV-', '');
  
  const pdfs: GeneratedPDF[] = [];
  
  // 1. Devis Global (combiné Artisan + Joel)
  const devisBlob = await pdf(
    <DevisGlobal intervention={intervention} joelInfo={joelInfo} artisan={artisan} />
  ).toBlob();
  pdfs.push({
    name: `Devis_Client_${baseNumber}.pdf`,
    blob: devisBlob
  });
  
  // 2. Facture Artisan (Main d'œuvre)
  const hasMainOeuvre = intervention.lignes.some(l => l.type === 'main_oeuvre');
  if (hasMainOeuvre) {
    const factureArtisanBlob = await pdf(
      <FactureArtisan 
        intervention={intervention} 
        artisan={artisan} 
        factureNumber={`FAC-ART-${baseNumber}`}
      />
    ).toBlob();
    pdfs.push({
      name: `Facture_Artisan_${artisan.nom_societe.replace(/\s+/g, '_')}_${baseNumber}.pdf`,
      blob: factureArtisanBlob
    });
  }
  
  // 3. Facture Matériel (Joel)
  const hasMateriel = intervention.lignes.some(l => l.type === 'materiel');
  if (hasMateriel) {
    const factureMaterielBlob = await pdf(
      <FactureMateriel 
        intervention={intervention} 
        joelInfo={joelInfo} 
        factureNumber={`FAC-MAT-${baseNumber}`}
      />
    ).toBlob();
    pdfs.push({
      name: `Facture_Materiel_${baseNumber}.pdf`,
      blob: factureMaterielBlob
    });
  }
  
  // 4. Facture Frais (Joel -> Artisan : commission 30% sur main d'oeuvre)
  const hasFrais = intervention.lignes.some(l => l.type === 'frais_relation');
  if (hasFrais) {
    const factureFraisBlob = await pdf(
      <FactureFrais 
        intervention={intervention} 
        joelInfo={joelInfo}
        artisan={artisan}
        factureNumber={`FAC-FRA-${baseNumber}`}
      />
    ).toBlob();
    pdfs.push({
      name: `Facture_Commission_${artisan.nom_societe.replace(/\s+/g, '_')}_${baseNumber}.pdf`,
      blob: factureFraisBlob
    });
  }
  
  return pdfs;
}

export function downloadPDF(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadAllPDFs(pdfs: GeneratedPDF[]) {
  // Download each PDF with a slight delay to prevent browser blocking
  for (const pdfFile of pdfs) {
    downloadPDF(pdfFile.blob, pdfFile.name);
    await new Promise(resolve => setTimeout(resolve, 500));
  }
}

// Utility to create a ZIP file with all PDFs (requires JSZip)
export async function createPDFsZip(pdfs: GeneratedPDF[]): Promise<Blob> {
  // Dynamic import for JSZip (optional dependency)
  const JSZip = (await import('jszip')).default;
  const zip = new JSZip();
  
  for (const pdfFile of pdfs) {
    zip.file(pdfFile.name, pdfFile.blob);
  }
  
  return zip.generateAsync({ type: 'blob' });
}
