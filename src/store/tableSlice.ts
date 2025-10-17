
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TableData {
  id: number;
  name: string;
  email: string;
  age: number;
  role: string;
  department?: string;
  location?: string;
}

interface TableState {
  data: TableData[];
  columns: (keyof TableData)[];
}

const storedColumns = typeof window !== 'undefined' ? localStorage.getItem('tableColumns') : null;
const initialColumns = storedColumns ? JSON.parse(storedColumns) : ['name', 'email', 'age', 'role'];

const initialState: TableState = {
  data: [
    { id: 1, name: 'John Doe', email: 'john.doe@example.com', age: 30, role: 'Developer' },
    { id: 2, name: 'Jane Smith', email: 'jane.smith@example.com', age: 25, role: 'Designer' },
  ],
  columns: initialColumns,
};

const tableSlice = createSlice({
  name: 'table',
  initialState,
  reducers: {
    setData: (state, action: PayloadAction<TableData[]>) => {
      state.data = action.payload;
    },
    setColumns: (state, action: PayloadAction<(keyof TableData)[]>) => {
      state.columns = action.payload;
      if (typeof window !== 'undefined') {
        localStorage.setItem('tableColumns', JSON.stringify(action.payload));
      }
    },
  },
});

export const { setData, setColumns } = tableSlice.actions;
export default tableSlice.reducer;
