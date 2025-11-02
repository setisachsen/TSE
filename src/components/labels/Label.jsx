import React from "react";

export default function Label({ product }) {
  // QR Code mit besserer Größe und Fehlerkorrektur
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=94x94&data=${encodeURIComponent(product.article_number)}&ecc=M`;

  return (
    <div 
        className="label-container bg-white border border-dashed border-slate-400 text-black overflow-hidden break-inside-avoid"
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
            border: 1px solid #000 !important;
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
        <h3 className="font-bold text-base leading-tight truncate m-0 p-0 mb-1" style={{ fontSize: '15px', lineHeight: '1.1' }}>
            {product.name}
        </h3>
        <p className="text-sm text-slate-700 m-0 p-0 mb-1 font-mono" style={{ fontSize: '12px' }}>
            Nr: {product.article_number}
        </p>
        <p className="font-bold text-xl m-0 p-0 mt-auto" style={{ fontSize: '20px', fontFamily: 'Arial, sans-serif' }}>
            €{product.sale_price?.toFixed(2)}
        </p>
      </div>
      
      <div className="flex-shrink-0 flex items-center justify-center" style={{ width: '94px', height: '94px' }}>
        <img 
            src={qrCodeUrl} 
            alt={`QR: ${product.article_number}`}
            className="qr-code-img"
            width="94"
            height="94"
            style={{ 
              border: 'none',
              display: 'block',
              imageRendering: 'pixelated'
            }}
            onError={(e) => {
              // Fallback zu Google Charts API
              e.target.src = `https://chart.googleapis.com/chart?chs=94x94&cht=qr&chl=${encodeURIComponent(product.article_number)}&choe=UTF-8`;
            }}
        />
      </div>
    </div>
  );
}