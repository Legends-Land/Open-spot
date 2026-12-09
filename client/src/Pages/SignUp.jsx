import axios from "axios";
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom";



function SignUp () {
  const navigate = useNavigate();
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: "GUEST"
  });

  console.log("Signup field check:", {
  firstName: values.firstName,
  lastName: values.lastName,
  email: values.email,
  passwordPresent:
    typeof values.password === "string" &&
    values.password.trim() !== "",
});

  const handleEvent = (e) => {
  setValues({...values, [e.target.name]: e.target.value})
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    try{
      // const response = await axios.post(`${import.meta.env.VITE_SERVER_URL}/auth/signup`,values);
      const response = await axios.post("http://localhost:3002/auth/signup", values)
 
      console.log("Register Response:" , response.data);
      console.log("Received from tha backend");
      
      // navigate('/')


      //Clears my value one handleSubmit is ran
      setValues({
        firstName: "",
        lastName: "",
        username: "",
        email: "",
        password: "",
      });

      if (response.status === 201) {
        navigate("/");
      }
      
      console.log("Register Response:" , response.data);
      console.log("Received from tha backend");
      navigate('/')
      } catch(err) {
        console.error("Full Error|:", err.response?.data)

      }


      
    
    }; //Closing brackets for my function 
    
    return(
      <>
        <form>
          <h2>Register Page</h2>
          <input
          name="firstName"
          placeholder="First Name"
          type=""
          onChange={handleEvent}
          />
          <input
          name="lastName"
          placeholder="Last Name"
          type=""
          onChange={handleEvent}
          />
          <input
          name="email"
          placeholder="E-mail"
          type=""
          onChange={handleEvent}
          />
          <input
          name="password"
          placeholder="Password"
          type="password"
          onChange={handleEvent}
          />


          <button
          onClick={handleSubmit}
          >Register</button>

          <Link to = "/"> Login here</Link>

          <label>
            <input
          type="radio"
          name="role"
          value="GUEST"
          checked={values.role === "GUEST"}
          onChange={handleEvent}
          /> Guest
          </label>

          <label>
            <input
          type="radio"
          name="role"
          value="HOST"
          checked={values.role === "HOST"}
          onChange={handleEvent}
          /> Host
          </label>
        </form>
    
    
      </>
    )
  };



export default SignUp;