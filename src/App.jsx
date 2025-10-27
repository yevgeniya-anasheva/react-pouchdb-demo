import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import PouchDB from "pouchdb";
import Table from './Table';

function App() {
  const [data, setData] = useState([]);
  const [newCustomerID, setNewCustomerID] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [totalRows, setTotalRows] = useState(0);
  const [open, setOpen] = useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const PAGE_SIZE = 25;

  const db = useMemo(() => new PouchDB("telcom"), []);
  const remoteCouch = useMemo(
    () => "http://admin:12345@localhost:5984/telcom",
    []
  );

  async function loadPage(p) {
    try {
      const resp = await db.allDocs({
        include_docs: true,
        descending: false,
        limit: PAGE_SIZE,
        skip: p * PAGE_SIZE,
      });
      setData(resp.rows.map((r) => r.doc));
      setTotalRows(resp.total_rows);
    } catch (e) {
      setError(String(e));
    }
  }

  useEffect(() => {
    loadPage(page);
  }, [page]);

  async function addCustomer(e) {
    e.preventDefault();
    const customerID = newCustomerID.trim();
    if (!customerID) return;
    const customer = {
      _id: new Date().toISOString(),
      customerID,
      gender: "",
      SeniorCitizen: 0,
      Partner: "",
      Dependents: "",
      tenure: 0,
      PhoneService: "",
      MultipleLines: "",
      InternetService: "",
      OnlineSecurity: "",
      OnlineBackup: "",
      DeviceProtection: "",
      TechSupport: "",
      StreamingTV: "",
      StreamingMovies: "",
      Contract: "",
      PaperlessBilling: "",
      PaymentMethod: "",
      MonthlyCharges: 0,
      TotalCharges: 0,
      Churn: "",
      type: "",
    };
    try {
      await db.put(customer);
      setNewCustomerID("");
      await loadPage(page);
    } catch (e) {
      setError(String(e));
    }
  }

  async function deleteCustomer(customer) {
    try {
      await db.remove(customer);
      // If we deleted the last item on the page and it's empty, move back a page
      const nextCount = data.length - 1;
      const nextPage = nextCount === 0 && page > 0 ? page - 1 : page;
      if (nextPage !== page) setPage(nextPage);
      await loadPage(nextPage);
    } catch (e) {
      setError(String(e));
    }
  }

  async function syncNow() {
    if (!remoteCouch) return;
    try {
      await db.replicate.from(remoteCouch);
      await db.replicate.to(remoteCouch);
      await loadPage(page);
    } catch (e) {
      setError(String(e));
    }
  }

  return (
    <div
      className="container"
      style={{
        width: "1200px",
        margin: "2rem auto",
        fontFamily: "system-ui, sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <h1 style={{ marginBottom: "1rem", textAlign: "center" }}>
        Telecom Customer Churn
      </h1>
      <Button variant="outlined" onClick={handleClickOpen}>
        Add a new customer
      </Button>

      {error && (
        <div style={{ color: "crimson", marginTop: 12 }}>Error: {error}</div>
      )}

      <div
        style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 16 }}
      >
        <Button
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
        >
          &lt; Prev
        </Button>
        <span>
          Page {page + 1} of {Math.max(1, Math.ceil(totalRows / PAGE_SIZE))}
        </span>
        <Button
          onClick={() => {
            const maxPage = Math.max(0, Math.ceil(totalRows / PAGE_SIZE) - 1);
            setPage((p) => Math.min(maxPage, p + 1));
          }}
          disabled={page + 1 >= Math.ceil(totalRows / PAGE_SIZE)}
        >
          Next &gt;
        </Button>
        <div style={{ flex: 1 }} />
        <Button onClick={syncNow}>Sync now</Button>
      </div>

      <div style={{ marginTop: 16, overflowX: "auto" }}>
        <Table 
          tableData={data} 
          deleteCustomer={deleteCustomer}
        />
      </div>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>New Customer</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Fill out the details below to add a new customer.
          </DialogContentText>
          <form onSubmit={addCustomer} id="customer-form">
            <div style={{ display: "flex", gap: 8 }}>
              <TextField
                required
                margin="dense"
                id="customerID"
                name="customerID"
                label="Customer ID"
                fullWidth
                variant="standard"
              />
              <TextField
                required
                margin="dense"
                id="gender"
                name="Gender"
                label="Gender"
                fullWidth
                variant="standard"
              />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <TextField
                required
                margin="dense"
                id="seniorCitizen"
                name="SeniorCitizen"
                label="Senior Citizen"
                fullWidth
                variant="standard"
              />
              <TextField
                required
                margin="dense"
                id="internetService"
                name="InternetService"
                label="Internet Service"
                fullWidth
                variant="standard"
              />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <TextField
                required
                margin="dense"
                id="monthlyCharges"
                name="MonthlyCharges"
                label="Monthly Charges"
                fullWidth
                variant="standard"
              />
              <TextField
                required
                margin="dense"
                id="churn"
                name="Churn"
                label="Churn"
                fullWidth
                variant="standard"
              />
            </div>
          </form>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button type="submit" form="customer-form">
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default App;
