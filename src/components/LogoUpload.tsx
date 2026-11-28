import React, { useRef, useState } from 'react';
import { toast } from 'react-hot-toast';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { readLogoFile } from '@/utils/qrLogo';

interface LogoUploadProps {
  logo: string | null;
  onChange: (logo: string | null) => void;
}

const LogoUpload: React.FC<LogoUploadProps> = ({ logo, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      onChange(await readLogoFile(file));
      toast.success('Logo dodat u QR kod', { duration: 2000, position: 'bottom-center' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Greška pri učitavanju logoa', {
        duration: 2500,
        position: 'bottom-center',
      });
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="mt-6 max-w-md mx-auto text-left">
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        Logo u QR kodu <span className="font-normal text-gray-400">(opciono)</span>
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/svg+xml,image/webp"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      {logo ? (
        <div className="flex items-center gap-4 border border-gray-200 rounded-xl p-3 bg-gray-50">
          <img src={logo} alt="Logo" className="w-14 h-14 object-contain bg-white rounded-lg border border-gray-200 p-1" />
          <div className="flex-1 text-sm text-gray-600">Logo se prikazuje u QR kodu i na uplatnici.</div>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <Upload size={14} />
              Promeni
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <Trash2 size={14} />
              Ukloni
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`w-full border-2 border-dashed rounded-xl p-5 flex flex-col items-center justify-center gap-2 transition-colors
            ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}`}
        >
          <ImagePlus size={28} className="text-gray-400" />
          <span className="text-sm font-semibold text-gray-700">Ubacite logo</span>
          <span className="text-xs text-gray-500">Kliknite ili prevucite sliku (PNG, JPG, SVG)</span>
        </button>
      )}
    </div>
  );
};

export default LogoUpload;
