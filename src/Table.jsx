import { useMemo } from "react";
import Button from '@mui/material/Button';

const Table = ({ tableData, deleteCustomer }) => {
  const data = useMemo(() => tableData ? tableData : [], [tableData]);

  return (
    <table className="customer-table">
      <thead>
        <tr>
          <th>Customer ID</th>
          <th>Gender</th>
          <th>Senior Citizen</th>
          <th>Partner</th>
          <th>Dependents</th>
          <th>Tenure</th>
          <th>Phone Service</th>
          <th>Internet Service</th>
          <th>Contract</th>
          <th>Monthly Charges</th>
          <th>Total Charges</th>
          <th>Churn</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {data && data.length > 0 && data.map((customer) => (
            <tr key={customer._id}>
              <td>{customer.customerID || ""}</td>
              <td>{customer.gender || ""}</td>
              <td>{customer.SeniorCitizen.toString() || ""}</td>
              <td>{customer.Partner || ""}</td>
              <td>{customer.Dependents || ""}</td>
              <td>{customer.tenure || ""}</td>
              <td>{customer.PhoneService || ""}</td>
              <td>{customer.InternetService || ""}</td>
              <td>{customer.Contract || ""}</td>
              <td>${customer.MonthlyCharges || ""}</td>
              <td>${customer.TotalCharges || ""}</td>
              <td>
                <span
                  style={{
                    padding: "2px 6px",
                    borderRadius: "4px",
                    backgroundColor:
                      customer.Churn === "Yes" ? "#f8d7da" : "#d4edda",
                    color: customer.Churn === "Yes" ? "#721c24" : "#155724",
                  }}
                >
                  {customer.Churn || ""}
                </span>
              </td>
              <td>
                <Button
                  onClick={() => deleteCustomer(customer)}
                  color="error"
                  style={{
                    padding: "4px 8px",
                    backgroundColor: "#dc3545",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Delete
                </Button>
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  );
};

export default Table;
