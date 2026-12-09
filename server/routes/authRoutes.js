import express from "express";
import jwt from "jsonwebtoken"
import prisma from "../prismaClient.js";
import bcrypt from "bcryptjs";
import { data } from "react-router-dom";
 import { hasSubscribers } from "node:diagnostics_channel";


const router = express.Router();



router.post("/signup", async (req, res) => {
  const { firstName, lastName, email, password, role } =
    req.body ?? {};

  const requiredFields = [firstName, lastName, email, password];

  if (
    requiredFields.some(
      (value) => typeof value !== "string" || value.trim() === ""
    )
  ) {
    return res.status(400).json({
      message: "First name, last name, email, and password are required.",
    });
  }

  if (role !== "HOST" && role !== "GUEST") {
    return res.status(400).json({
      message: "Please select a role.",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.$transaction(async (database) => {
      const newUser = await database.user.create({
        data: {
          email: email.trim(),
          password: hashedPassword,
          role,
        },
      });

      if (role === "HOST") {
        await database.host.create({
          data: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            userId: newUser.id,
          },
        })
      } else {
        await database.guest.create({
          data: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            userId: newUser.id,
          },
        });
      }

      return newUser;
    });

    return res.status(201).json({
      message: "Account created.",
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Signup failed:", err);

    if (err.code === "P2002") {
      return res.status(409).json({
        message: "An account with these unique details already exists.",
      });
    }

    return res.status(500).json({
      message: "Unable to create account.",
    });
  }
});



//   const {email, password, role, firstname, lastname} = req.body
  
//   //Hashing password from the req body
//   const hashedPassword = bcrypt.hashSync(password, 10);

//   const user = await prisma.user.create({
//     data: {
//       email: email,
//       password: hashedPassword,
//       role,
//     }

//   })
//   console.log(data)

//     res.status(201).json({ message: "Register route works", user: user });

// })


// router.post('/login', async (req, res)=>{
//   const {email, password, role} = req.body

//   console.log(req.userId);

//   const user = await prisma.user.findUnique({
//     where: {
//       email: email,
//       role,
    
//     },

    
// });

//   if (!user) {
//     return res.status(404).json({ message: "User not found" });
//   }

//   if (user.role === 'GUEST') {
//   return res.status(200).json({ message: 'Login successful', redirect: '/guest/dashboard' });
//   return res.status(403).json({ message: 'Access denied' });
// }

// if (user.role === 'HOST') {
//   return res.status(200).json({ message: 'Login successful', redirect: '/host/dashboard' });
//   return res.status(403).json({ message: 'Access denied' });
// }





//   const isPasswordValid = bcrypt.compareSync(password, user.password);

//   if (!isPasswordValid) {
//     return res.status(401).json({ message: "Invalid password" });
//   }

// const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
//     expiresIn: "1h",
//   });



//   return res.json({
//     token: token,
//     user: {
//       email: user.email,
//       role: user.role,
//     }
//   })



  // });


  router.post("/login", async (req, res) => {
  const { email, password, role } = req.body ?? {};

  // Reject empty inputs before querying the database.
  if (
    typeof email !== "string" ||
    email.trim() === "" ||
    typeof password !== "string" ||
    password.trim() === ""
  ) {
    return res.status(400).json({
      message: "Email and password are required.",
    });
  }

  if (role !== "GUEST" && role !== "HOST") {
    return res.status(400).json({
      message: "Select Guest or Host.",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: {
        email: email.trim(),
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Check the password before granting access.
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Compare the database role with the form selection.
    if (user.role !== role) {
      return res.status(403).json({
        message: "Your account is not registered for that role.",
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      redirect:
        user.role === "HOST"
          ? "/host/dashboard"
          : "/guest/dashboard",
      user: {
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Unable to log in.",
    });
  }
});
  


export default router;