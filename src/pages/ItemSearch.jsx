import React from 'react';
import EntityList from './EntityList';

export default function ItemSearch() {
  return (
    <EntityList title="Busca de Itens" endpoint="Items" query="$top=100" />
  );
}