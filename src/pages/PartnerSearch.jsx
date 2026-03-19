import React from 'react';
import EntityList from './EntityList';

export default function PartnerSearch() {
  return (
    <EntityList title="Busca de Parceiros de Negócios" endpoint="BusinessPartners" query="$top=100" />
  );
}