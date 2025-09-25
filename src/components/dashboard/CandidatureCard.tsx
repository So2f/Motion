
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Draggable } from "@hello-pangea/dnd";
import Image from 'next/image';

const prioriteColors = {
  haute: "bg-red-100 text-red-700 border-red-200",
  moyenne: "bg-yellow-100 text-yellow-700 border-yellow-200",
  basse: "bg-green-100 text-green-700 border-green-200"
};

export default function CandidatureCard({ candidature, index }) {
  return (
    <Draggable draggableId={candidature.id} index={index}>
      {(provided, snapshot) => (
        <Card
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          style={provided.draggableProps.style as React.CSSProperties}
          className={`cursor-grab group border-0 shadow-md transition-all duration-200 ${
            snapshot.isDragging
              ? 'z-50 ring-2 ring-teal-500 shadow-2xl bg-white'
              : 'hover-lift hover:shadow-xl'
          }`}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center shrink-0">
                {candidature.logo_entreprise ? (
                  <Image
                    src={candidature.logo_entreprise}
                    alt={candidature.nom_entreprise}
                    className="w-6 h-6 object-contain"
                  />
                ) : (
                  <Building2 className="w-5 h-5 text-gray-600" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 text-sm mb-1 truncate">
                  {candidature.nom_poste}
                </h4>
                <p className="text-xs text-gray-500 mb-2 font-medium">
                  {candidature.nom_entreprise}
                </p>

                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {candidature.date_candidature ?
                      format(new Date(candidature.date_candidature), "d MMM", { locale: fr }) :
                      "Non définie"
                    }
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <Badge className={`text-xs ${prioriteColors[candidature.priorite]} border`}>
                    {candidature.priorite}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </Draggable>
  );
}
