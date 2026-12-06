import React from "react"
import { useState,useEffect } from "react";
import HostSideBar from "../Components/HostSidebar";
import '../styles/Dashboard.css'
import axios from "axios";
import "../styles/Global.css";
import HostHamburgerMenu from "../Components/HostHamburgerMenu";
import "../styles/HamburgerMenu.css"


// function  Host(){
// return(
//   <div>
//     Host Dashboard from Legend
//     <input/>
//   </div>
// )
// };


const HostDashboard = () => {
  const [host, setHost] = useState({
    firstName:"",
    lastName: ""
  })

  const handleEvent = (e) =>{
    setHost({...host, [e.target.name]: e.target.value})
    console.log("Name", e.target.name)
    console.log("Value", e.target.value)
  }

  const handleSubmit = async (e) => {
  e.preventDefault();
  console.log("Submit handler started");
  console.log("Host being sent:", host);

  try {
    const token = localStorage.getItem("token");

    const response = await axios.post(
      "http://localhost:3002/host",
      host,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );


    console.log("Host created:", response.data);
        
  } catch (err) {
    console.error(
      "Creating Host failed:",
      err.response?.data || err.message
    );
  }
};

  // useEffect(()=> {
  //   axios.get( `${VITE_SERVER_URL}/host`)
  // })

  return (
    <div>
      
      <h2>Host Dashboard</h2>
      <div className="app-layout">

      <HostHamburgerMenu/>
      <HostSideBar/>
      </div>
      <form onSubmit={handleSubmit}>
  <input
    type="text"
    name="firstName"
    onChange={handleEvent}
    placeholder="First Name"
  />

  <input
    type="text"
    name="lastName"
    onChange={handleEvent}
    placeholder="Last Name"
  />

  <button type="submit">
    Submit
  </button>
</form>
  


      </div>

  );
};

export default HostDashboard;

