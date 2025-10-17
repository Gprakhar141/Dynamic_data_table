
'use client';

import React from 'react';
import { Button } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { saveAs } from 'file-saver';
import Papa from 'papaparse';

const ExportCSV = () => {
  const data = useSelector((state: RootState) => state.table.data);
  const columns = useSelector((state: RootState) => state.table.columns);

  const handleExport = () => {
    const visibleData = data.map(row => {
      const newRow: { [key: string]: any } = {};
      columns.forEach(col => {
        newRow[col as string] = row[col];
      });
      return newRow;
    });

    const csv = Papa.unparse(visibleData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'table-data.csv');
  };

  return (
    <Button variant="contained" onClick={handleExport}>
      Export CSV
    </Button>
  );
};

export default ExportCSV;
