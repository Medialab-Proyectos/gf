'use client';

import Link from 'next/link';
import { Car, Hash, Circle, FileCheck } from 'lucide-react';
import { Vehicle } from '@/lib/types';

interface VehicleCardProps {
  vehicle: Vehicle;
  clientName?: string;
  onClick?: () => void;
}

export default function VehicleCard({ vehicle, clientName, onClick }: VehicleCardProps) {
  const statusColors = {
    in_storage: 'bg-success/10 text-success border-success/20',
    checked_out: 'bg-amber-500/10 text-amber-700 border-amber-500/20',
    archived: 'bg-muted text-muted-foreground border-border',
  };

  const statusLabels = {
    in_storage: 'In Storage',
    checked_out: 'Checked Out',
    archived: 'Archived',
  };

  const content = (
    <div className="card-premium overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer active:scale-[0.98] group">
      {/* Image - Dominante */}
      <div className="aspect-[16/9] bg-gradient-to-br from-muted via-muted/80 to-muted/60 relative overflow-hidden">
        {vehicle.initialDocumentation?.rearExterior?.[0] || vehicle.initialDocumentation?.frontExterior?.[0] ? (
          <img
            src={vehicle.initialDocumentation.rearExterior[0] || vehicle.initialDocumentation.frontExterior[0]}
            alt={`${vehicle.make} ${vehicle.model}`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Car className="w-20 h-20 text-muted-foreground/20" strokeWidth={1} />
          </div>
        )}
        
        {/* Status Badge - Top Right */}
        <div className="absolute top-3 right-3">
          <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full border backdrop-blur-sm ${statusColors[vehicle.status]}`}>
            {statusLabels[vehicle.status]}
          </span>
        </div>
      </div>

      {/* Content - Estructura Premium */}
      <div className="p-5 space-y-3">
        {/* Brand - Uppercase Gold Small */}
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent">
          {vehicle.make}
        </p>

        {/* Model + Year - Título Principal */}
        <h3 className="text-lg font-bold text-balance leading-tight -mt-1">
          {vehicle.model} <span className="font-semibold">{vehicle.year}</span>
        </h3>

        {/* Divider Sutil */}
        <div className="border-t border-border/60" />

        {/* Metadata Row - 3 Items */}
        <div className="flex items-center justify-between text-sm pt-0.5">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Hash className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="font-medium text-xs">{vehicle.licensePlate}</span>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Circle className="w-2.5 h-2.5" fill="currentColor" />
            <span className="text-xs">{vehicle.color}</span>
          </div>

          <div className="flex items-center gap-1.5 text-muted-foreground">
            <FileCheck className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">
              {vehicle.registrationCompleted ? 'Complete' : 'Incomplete'}
            </span>
          </div>
        </div>

        {clientName && (
          <p className="text-xs text-muted-foreground pt-1 border-t border-border/40">
            Owner: <span className="font-medium">{clientName}</span>
          </p>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return <div onClick={onClick}>{content}</div>;
  }

  return <Link href={`/vehicles/${vehicle.id}`}>{content}</Link>;
}
