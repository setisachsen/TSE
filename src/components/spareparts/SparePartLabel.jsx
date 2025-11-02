import React from "react";

export default function SparePartLabel({ sparePart }) {
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=94x94&data=${encodeURIComponent(sparePart.part_number)}&ecc=M`;

  return (
    <div 
        className="label-container bg-white border-2 border-blue-600 text-black overflow-hidden break-inside-avoid"
        style={{ 
          width: '340px', 
          height: '110px', 
          padding: '8px', 
          display: 'flex', 
          pageBreakInside: 'avoid',
          boxSizing: 'border-box'
        }}
    >
      <style>{`
        @media print {
          .label-container {
            border: 2px solid #2563eb !important;
            margin: 0;
            page-break-inside: avoid;
          }
          .qr-code-img {
            image-rendering: pixelated;
            image-rendering: -moz-crisp-edges;
            image-rendering: crisp-edges;
          }
        }
        @page {
          size: A4;
          margin: 5mm;
        }
      `}</style>
      
      <div className="flex-1 flex flex-col justify-center overflow-hidden pr-2">
        <div className="flex items-center gap-1 mb-1">
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">ET</span>
          <h3 className="font-bold text-sm leading-tight truncate" style={{ fontSize: '14px', lineHeight: '1.1' }}>
              {sparePart.name}
          </h3>
        </div>
        <p className="text-xs text-slate-700 m-0 p-0 mb-1 font-mono truncate" style={{ fontSize: '11px' }}>
            {sparePart.part_number}
        </p>
        {sparePart.compatible_with && (
          <p className="text-xs text-slate-600 m-0 p-0 mb-1 truncate" style={{ fontSize: '10px' }}>
            Komp.: {sparePart.compatible_with}
          </p>
        )}
        <div className="flex items-center justify-between mt-auto">
          <p className="font-bold text-lg m-0 p-0" style={{ fontSize: '18px', fontFamily: 'Arial, sans-serif' }}>
              €{sparePart.sale_price?.toFixed(2)}
          </p>
          {sparePart.location && (
            <span className="text-xs text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
              {sparePart.location}
            </span>
          )}
        </div>
      </div>
      
      <div className="flex-shrink-0 flex items-center justify-center" style={{ width: '94px', height: '94px' }}>
        <img 
            src={qrCodeUrl} 
            alt={`QR: ${sparePart.part_number}`}
            className="qr-code-img"
            width="94"
            height="94"
            style={{ 
              border: 'none',
              display: 'block',
              imageRendering: 'pixelated'
            }}
            onError={(e) => {
              e.target.src = `https://chart.googleapis.com/chart?chs=94x94&cht=qr&chl=${encodeURIComponent(sparePart.part_number)}&choe=UTF-8`;
            }}
        />
      </div>
    </div>
  );
}