
'use client';

import React, { useRef } from 'react';
import { Button } from '@mui/material';
import Papa from 'papaparse';
import { useDispatch } from 'react-redux';
import { setData, setColumns } from '../store/tableSlice';

const ImportCSV = () => {
  const dispatch = useDispatch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];

      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const parsedData = results.data.map((row: any, index: number) => ({
            id: index + 1, // Assign a unique ID
            ...row,
          }));
          const parsedColumns = Object.keys(parsedData[0] || {});

          dispatch(setData(parsedData));
          dispatch(setColumns(parsedColumns));
        },
        error: (error: any) => {
          console.error("Error parsing CSV:", error);
          alert("Error parsing CSV. Please check the file format.");
        },
      });
    }
  };

  const handleButtonClick = () => {
    console.log("Import CSV button clicked");
    fileInputRef.current?.click();
  };

  return (
    <div>
      <input
        type="file"
        accept=".csv"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />
      <Button variant="contained" onClick={handleButtonClick}>
        Import CSV
      </Button>
    </div>
  );
};

export default ImportCSV;
