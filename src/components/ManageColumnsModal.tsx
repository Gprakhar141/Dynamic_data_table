
'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { setColumns, setData } from '../store/tableSlice';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Checkbox, FormControlLabel, TextField, FormGroup } from '@mui/material';

interface ManageColumnsModalProps {
  open: boolean;
  onClose: () => void;
}

const ManageColumnsModal: React.FC<ManageColumnsModalProps> = ({ open, onClose }) => {
  const dispatch = useDispatch();
  const currentColumns = useSelector((state: RootState) => state.table.columns);
  const data = useSelector((state: RootState) => state.table.data);

  const allPossibleColumns = Array.from(new Set([...currentColumns, ...data.flatMap(Object.keys)])) as (keyof typeof data[0])[];

  const [selectedColumns, setSelectedColumns] = useState<string[]>(currentColumns as string[]);
  const [newColumnName, setNewColumnName] = useState<string>('');

  const handleToggleColumn = (column: string) => {
    setSelectedColumns((prev) =>
      prev.includes(column) ? prev.filter((c) => c !== column) : [...prev, column]
    );
  };

  const handleAddColumn = () => {
    if (newColumnName && !allPossibleColumns.includes(newColumnName as keyof typeof data[0])) {
      dispatch(setColumns([...currentColumns, newColumnName as keyof typeof data[0]]));
      setSelectedColumns((prev) => [...prev, newColumnName]);
      setNewColumnName('');
    }
  };

  const handleSave = () => {
    dispatch(setColumns(selectedColumns as (keyof typeof data[0])[]));
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Manage Columns</DialogTitle>
      <DialogContent>
        <FormGroup>
          {allPossibleColumns.map((column) => (
            <FormControlLabel
              key={column}
              control={
                <Checkbox
                  checked={selectedColumns.includes(column as string)}
                  onChange={() => handleToggleColumn(column as string)}
                />
              }
              label={column.toUpperCase()}
            />
          ))}
        </FormGroup>
        <TextField
          label="New Column Name"
          variant="outlined"
          fullWidth
          value={newColumnName}
          onChange={(e) => setNewColumnName(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleAddColumn();
            }
          }}
          style={{ marginTop: '1rem' }}
        />
        <Button onClick={handleAddColumn} variant="contained" style={{ marginTop: '1rem' }}>
          Add New Column
        </Button>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSave} variant="contained">Save</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ManageColumnsModal;
