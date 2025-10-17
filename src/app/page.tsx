'use client';

import DataTable from '../components/DataTable';
import { Container } from '@mui/material';

export default function Home() {
  return (
    <Container maxWidth="xl" style={{ padding: '2rem' }}>
      <DataTable />
    </Container>
  );
}
