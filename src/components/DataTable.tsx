
'use client';

import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, TableSortLabel, TextField, TablePagination, Button, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import ManageColumnsModal from './ManageColumnsModal';
import ImportCSV from './ImportCSV';
import ExportCSV from './ExportCSV';
import { setData } from '../store/tableSlice';
import { useThemeContext } from '../theme/CustomThemeProvider';

interface TableData {
  id: number;
  name: string;
  email: string;
  age: number;
  role: string;
  department?: string;
  location?: string;
}

type Order = 'asc' | 'desc';

function descendingComparator<T>(a: T, b: T, orderBy: keyof T) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

function getComparator<Key extends keyof any>(order: Order, orderBy: Key): (a: { [key in Key]: number | string }, b: { [key in Key]: number | string }) => number {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

function stableSort<T>(array: T[], comparator: (a: T, b: T) => number) {
  const stabilizedThis = array.map((el, index) => [el, index] as [T, number]);
  stabilizedThis.sort((a, b) => {
    const order = comparator(a[0], b[0]);
    if (order !== 0) {
      return order;
    }
    return a[1] - b[1];
  });
  return stabilizedThis.map((el) => el[0]);
}

const DataTable = () => {
  const dispatch = useDispatch();
  const { data, columns } = useSelector((state: RootState) => state.table);
  const [order, setOrder] = useState<Order>('asc');
  const [orderBy, setOrderBy] = useState<keyof TableData>('name');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [openManageColumns, setOpenManageColumns] = useState(false);
  const [editingCell, setEditingCell] = useState<{ id: number; column: keyof TableData } | null>(null);
  const [editedData, setEditedData] = useState<TableData[]>(data);
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<number | null>(null);
  const { toggleTheme, mode } = useThemeContext();

  React.useEffect(() => {
    setEditedData(data);
  }, [data]);

  const handleRequestSort = (
    event: React.MouseEvent<unknown>,
    property: keyof TableData,
  ) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
    setPage(0); // Reset page when searching
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset page when changing rows per page
  };

  const handleOpenManageColumns = () => {
    setOpenManageColumns(true);
  };

  const handleCloseManageColumns = () => {
    setOpenManageColumns(false);
  };

  const handleDoubleClick = (id: number, column: keyof TableData) => {
    setEditingCell({ id, column });
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, id: number, column: keyof TableData) => {
    setEditedData((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, [column]: event.target.value } : row
      )
    );
  };

  const handleSaveAll = () => {
    dispatch(setData(editedData));
    setEditingCell(null);
  };

  const handleCancelAll = () => {
    setEditingCell(null);
    setEditedData(data);
  };

  const handleDeleteClick = (id: number) => {
    setRowToDelete(id);
    setOpenConfirmDialog(true);
  };

  const handleConfirmDelete = () => {
    if (rowToDelete !== null) {
      const updatedData = data.filter((row) => row.id !== rowToDelete);
      dispatch(setData(updatedData));
      setOpenConfirmDialog(false);
      setRowToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setOpenConfirmDialog(false);
    setRowToDelete(null);
  };

  const filteredData = data.filter((row) =>
    Object.values(row).some((value) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const sortedAndFilteredData = stableSort(filteredData, getComparator(order, orderBy));

  const paginatedData = sortedAndFilteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Paper>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <TextField
          label="Search"
          variant="outlined"
          value={searchTerm}
          onChange={handleSearchChange}
          style={{ flexGrow: 1, marginRight: '1rem' }}
        />
        <ImportCSV />
        <ExportCSV />
        <Button variant="contained" onClick={handleOpenManageColumns}>
          Manage Columns
        </Button>
        <Button variant="contained" onClick={toggleTheme} style={{ marginLeft: '1rem' }}>
          Toggle {mode === 'light' ? 'Dark' : 'Light'} Mode
        </Button>
      </div>
      {editingCell && (
        <div style={{ marginBottom: '1rem' }}>
          <Button onClick={handleSaveAll} variant="contained" color="primary" style={{ marginRight: '1rem' }}>
            Save All
          </Button>
          <Button onClick={handleCancelAll} variant="outlined" color="secondary">
            Cancel All
          </Button>
        </div>
      )}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column}
                  sortDirection={orderBy === column ? order : false}
                >
                  <TableSortLabel
                    active={orderBy === column}
                    direction={orderBy === column ? order : 'asc'}
                    onClick={(event) => handleRequestSort(event, column)}
                  >
                    {column.toUpperCase()}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedData.map((row) => (
              <TableRow key={row.id}>
                {columns.map((column) => (
                  <TableCell
                    key={column}
                    onDoubleClick={() => handleDoubleClick(row.id, column)}
                  >
                    {editingCell?.id === row.id && editingCell?.column === column ? (
                      <TextField
                        value={editedData.find(d => d.id === row.id)?.[column] || ''}
                        onChange={(e) => handleChange(e, row.id, column)}
                        onBlur={() => setEditingCell(null)}
                        autoFocus
                      />
                    ) : (
                      row[column]
                    )}
                  </TableCell>
                ))}
                <TableCell>
                  <Button variant="outlined" color="error" onClick={() => handleDeleteClick(row.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredData.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
      <ManageColumnsModal
        open={openManageColumns}
        onClose={handleCloseManageColumns}
      />

      <Dialog
        open={openConfirmDialog}
        onClose={handleCancelDelete}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">
          {"Confirm Delete"}
        </DialogTitle>
        <DialogContent>
          Are you sure you want to delete this row?
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete}>Cancel</Button>
          <Button onClick={handleConfirmDelete} autoFocus color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default DataTable;
