'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, FileText, Loader2, Package, Check } from 'lucide-react';
import { Intervention, Artisan, SocieteJoel } from '@/types';
import { GlassPanel, HexButton } from '@/components/jarvis';
import { generateAllPDFs, downloadAllPDFs, createPDFsZip, downloadPDF } from '@/components/pdf';

interface PDFPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  intervention: Intervention;
  artisan: Artisan;
  joelInfo: SocieteJoel;
}

interface GeneratedPDF {
  name: string;
  blob: Blob;
}

export function PDFPreview({
  isOpen,
  onClose,
  intervention,
  artisan,
  joelInfo,
}: PDFPreviewProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPDFs, setGeneratedPDFs] = useState<GeneratedPDF[]>([]);
  const [downloadedFiles, setDownloadedFiles] = useState<Set<string>>(new Set());

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const pdfs = await generateAllPDFs({ intervention, artisan, joelInfo });
      setGeneratedPDFs(pdfs);
    } catch (error) {
      console.error('Error generating PDFs:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadSingle = (pdfFile: GeneratedPDF) => {
    downloadPDF(pdfFile.blob, pdfFile.name);
    setDownloadedFiles(prev => {
      const newSet = new Set(prev);
      newSet.add(pdfFile.name);
      return newSet;
    });
  };

  const handleDownloadAll = async () => {
    await downloadAllPDFs(generatedPDFs);
    const names = new Set<string>();
    generatedPDFs.forEach(p => names.add(p.name));
    setDownloadedFiles(names);
  };

  const handleDownloadZip = async () => {
    const zipBlob = await createPDFsZip(generatedPDFs);
    downloadPDF(zipBlob, `Documents_${intervention.numero_devis}.zip`);
  };

  const handleClose = () => {
    setGeneratedPDFs([]);
    setDownloadedFiles(new Set());
    onClose();
  };

  const pdfTypes = [
    { type: 'devis', label: 'Devis Global', color: 'cyan', icon: FileText },
    { type: 'artisan', label: 'Facture Artisan', color: 'orange', icon: FileText },
    { type: 'materiel', label: 'Facture Matériel', color: 'cyan', icon: FileText },
    { type: 'frais', label: 'Facture Frais', color: 'purple', icon: FileText },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={e => e.stopPropagation()}
            >
              <GlassPanel className="w-full max-w-2xl" glow>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-glass-border">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-jarvis-green/10 border border-jarvis-green/30 flex items-center justify-center">
                      <Package className="text-jarvis-green" size={20} />
                    </div>
                    <div>
                      <h2 className="font-display text-xl uppercase tracking-wider text-jarvis-cyan">
                        Génération des PDFs
                      </h2>
                      <p className="text-sm text-jarvis-cyan/50">
                        {intervention.numero_devis}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleClose}
                    className="p-2 rounded-lg hover:bg-jarvis-cyan/10 transition-colors"
                  >
                    <X className="text-jarvis-cyan" size={20} />
                  </button>
                </div>

                {/* Content */}
                <div className="p-6">
                  {/* Pre-generation state */}
                  {generatedPDFs.length === 0 && (
                    <div className="text-center py-8">
                      {isGenerating ? (
                        <div className="flex flex-col items-center gap-4">
                          <Loader2 className="w-12 h-12 text-jarvis-cyan animate-spin" />
                          <p className="text-jarvis-cyan">Génération des documents en cours...</p>
                        </div>
                      ) : (
                        <>
                          <p className="text-jarvis-cyan/70 mb-6">
                            Cliquez sur le bouton ci-dessous pour générer les 4 documents PDF de l&apos;intervention.
                          </p>
                          
                          {/* Preview of what will be generated */}
                          <div className="grid grid-cols-2 gap-3 mb-6">
                            {pdfTypes.map((item) => (
                              <div
                                key={item.type}
                                className={`p-3 bg-jarvis-${item.color}/5 border border-jarvis-${item.color}/20 rounded-lg flex items-center gap-3`}
                              >
                                <item.icon className={`text-jarvis-${item.color}`} size={18} />
                                <span className="text-sm text-jarvis-cyan/70">{item.label}</span>
                              </div>
                            ))}
                          </div>

                          <HexButton
                            onClick={handleGenerate}
                            loading={isGenerating}
                            hexShape={false}
                          >
                            Générer les documents
                          </HexButton>
                        </>
                      )}
                    </div>
                  )}

                  {/* Post-generation state */}
                  {generatedPDFs.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-4 text-jarvis-green">
                        <Check size={20} />
                        <span className="font-display uppercase tracking-wider">
                          {generatedPDFs.length} documents générés
                        </span>
                      </div>

                      {/* PDF List */}
                      <div className="space-y-3 mb-6">
                        {generatedPDFs.map((pdfFile) => (
                          <motion.div
                            key={pdfFile.name}
                            className="flex items-center justify-between p-4 bg-jarvis-bg/50 border border-glass-border rounded-lg"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                          >
                            <div className="flex items-center gap-3">
                              <FileText className="text-jarvis-cyan" size={20} />
                              <span className="text-sm text-jarvis-cyan">{pdfFile.name}</span>
                            </div>
                            <button
                              onClick={() => handleDownloadSingle(pdfFile)}
                              className={`p-2 rounded-lg transition-colors ${
                                downloadedFiles.has(pdfFile.name)
                                  ? 'bg-jarvis-green/20 text-jarvis-green'
                                  : 'hover:bg-jarvis-cyan/10 text-jarvis-cyan/70 hover:text-jarvis-cyan'
                              }`}
                            >
                              {downloadedFiles.has(pdfFile.name) ? (
                                <Check size={18} />
                              ) : (
                                <Download size={18} />
                              )}
                            </button>
                          </motion.div>
                        ))}
                      </div>

                      {/* Download Actions */}
                      <div className="flex items-center gap-3">
                        <HexButton
                          variant="secondary"
                          onClick={handleDownloadAll}
                          icon={Download}
                          hexShape={false}
                          className="flex-1"
                        >
                          Télécharger tous
                        </HexButton>
                        <HexButton
                          variant="success"
                          onClick={handleDownloadZip}
                          icon={Package}
                          hexShape={false}
                          className="flex-1"
                        >
                          Télécharger en ZIP
                        </HexButton>
                      </div>
                    </div>
                  )}
                </div>
              </GlassPanel>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
