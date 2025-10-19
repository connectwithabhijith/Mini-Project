import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import './styles/bloodcentre.css'; // Make sure to import the CSS
import { useNavigate } from 'react-router-dom';
const BloodCenterProfile = () => {
  let navigate = useNavigate();
  const { id } = useParams(); // Get the ID from the URL params
  const [bloodStock, setBloodStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  // Sample blood groups data structure
  const bloodGroups = [
    'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
  ];

  useEffect(() => {
    const fetchBloodStock = async () => {
      try {
        // Replace with your actual API endpoint
        const response = await axios.get(`http://localhost:3001/bhome/${id}`);
        
        console.log("Fetched data:", response); 
        
        // If API returns empty, initialize with default values
        if (response.data.length === 0) {
          const initialStock = bloodGroups.map(group => ({
            group,
            units: 0,
            lastUpdated: new Date().toISOString()
          }));
          setBloodStock(initialStock);
        } else {
          setBloodStock(response.data);
        }
      } catch (err) {
        setError('Failed to fetch blood stock data');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchBloodStock();
  }, []);

  const handleUpdateStock = async (group, newUnits) => {
    try {
      // Replace with your actual API endpoint
      const response = await axios.post(`http://localhost:3001/bloodupdate`, {
        centreId: id,
        group:group,
        units: newUnits
      });
      console.log(response.data);
      setBloodStock(prevStock => 
        prevStock.map(item => 
          item.group === group 
            ? { ...item, units: newUnits, lastUpdated: new Date().toISOString() } 
            : item
        )
      );
    } catch (err) {
      setError('Failed to update stock');
      console.error('Error:', err);
    }
  };

  async function handlebloodstockrequest(bloodgroup) {
    try{
      const response = await axios.post('http://localhost:3001/sendnotification',{
        bloodgroup: bloodgroup,
        centreId: id
      })

      console.log(response.data);

    }catch(err){
      console.error('Error:', err);
      setError('Failed to send blood request');
    }
  
  }

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading blood stock data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        {error}
      </div>
    );
  }

  return (
    <div className="blood-center-container">
      <h2 className="page-title">Blood Bank Inventory</h2>
      
      <div className="blood-stock-card">
        <div className="card-header">
          <h3>Current Blood Stock</h3>
          <p className="last-updated">
            Last updated: {new Date().toLocaleDateString()}
          </p>
        </div>
        
        <div className="table-responsive">
          <table className="blood-stock-table">
            <thead>
              <tr>
                <th>Blood Group</th>
                <th>Available Units</th>
                <th>Status</th>
                <th>Last Update</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bloodStock.map((item) => (
                <tr key={item.bloodgroup}>
                  <td>
                    <span className="blood-group-badge">
                      {item.bloodgroup}
                    </span>
                  </td>
                  <td>
                    <input
                      type="number"
                      className="units-input"
                      value={item.available_units}
                      min="0"
                      onChange={(e) => {
                        const updatedStock = bloodStock.map(i =>
                          i.bloodgroup === item.bloodgroup 
                            ? { ...i, available_units: parseInt(e.target.value) || 0 } 
                            : i
                        );
                        setBloodStock(updatedStock);
                      }}
                    />
                  </td>
                  <td>
                    <span className={`status-badge ${
                      item.available_units > 10 ? 'status-adequate' : 
                      item.available_units > 3 ? 'status-low' : 'status-critical'
                    }`}>
                      {item.available_units > 10 ? 'Adequate' : 
                       item.available_units > 3 ? 'Low' : 'Critical'}
                    </span>
                  </td>
                  <td>
                    {item.last_update ? 
                      new Date(item.last_update).toLocaleString() : 
                      'N/A'}
                  </td>
                  <td>
                    <div className='align-buttons'>
                    <button
                      className="btn-update"
                      onClick={() => handleUpdateStock(item.bloodgroup, item.available_units)}
                    >
                      Update
                    </button>
                    {item.available_units < 10 && <button className='btn-update btn-col' onClick={()=>{handlebloodstockrequest(item.bloodgroup)}}>request blood</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan="5">
                  <div className="stock-summary">
                    <span>Total Units: {bloodStock.reduce((sum, item) => sum + item.available_units, 0)}</span>
                    <span>Critical Stocks: {
                      bloodStock.filter(item => item.available_units <= 3).length
                    }</span>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BloodCenterProfile;