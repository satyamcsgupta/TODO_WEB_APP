const express = require("express");
const path = require("path");
const crypto = require("crypto");
const loadEnvFile = require("./config/loadEnv");

loadEnvFile();

const app = express();
const port = process.env.PORT || 8080;
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
const mongoDbName = process.env.MONGODB_DB_NAME || process.env.MONGO_DB_NAME || "todo_space_mvp";
const isProduction = process.env.NODE_ENV === "production";
const sessionSecret = process.env.SESSION_SECRET || (isProduction ? "" : "change-this-dev-session-secret-for-local-dev");
const sessionMaxAgeMs = 24 * 60 * 60 * 1000;

const mongoose = require("mongoose");
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.set("trust proxy", 1);
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
const user_info = require("./models/users.js");
const Todo = require("./models/todo.js");
const nodemailer = require("nodemailer");
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

const sendAlert = (res, message, redirectTo) => {
  return res.send(`
    <script>
      alert(${JSON.stringify(message)});
      window.location.href = ${JSON.stringify(redirectTo)};
    </script>
  `);
};

const sendOtpMail = async (email, otp) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`Email is not configured. Password reset OTP for ${email}: ${otp}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your TO_DO SPACE password reset OTP",
    text: `Your password reset OTP is ${otp}. It will expire in 10 minutes.`
  });
};
async function main() {
  if (!mongoUri || mongoUri.includes("USERNAME:PASSWORD") || mongoUri.includes("CLUSTER_URL")) {
    throw new Error("Set MONGODB_URI to your real MongoDB Atlas connection string.");
  }

  if (isProduction && !process.env.SESSION_SECRET) {
    throw new Error("Set SESSION_SECRET before deploying to production.");
  }

  if (sessionSecret.length < 32) {
    console.warn("SESSION_SECRET is set, but 32+ random characters is recommended.");
  }

  await mongoose.connect(mongoUri, { dbName: mongoDbName });
}
const bcrypt = require("bcrypt");

const parseCookies = (cookieHeader = "") => {
  return cookieHeader.split(";").reduce((cookies, cookie) => {
    const [name, ...valueParts] = cookie.trim().split("=");
    if (!name) return cookies;

    cookies[name] = decodeURIComponent(valueParts.join("="));
    return cookies;
  }, {});
};

const signSession = (payload) => {
  return crypto.createHmac("sha256", sessionSecret).update(payload).digest("base64url");
};

const encodeSession = (userId) => {
  const payload = Buffer.from(JSON.stringify({
    userId: userId.toString(),
    expiresAt: Date.now() + sessionMaxAgeMs,
    nonce: crypto.randomBytes(12).toString("hex")
  })).toString("base64url");

  return `${payload}.${signSession(payload)}`;
};

const decodeSession = (sessionToken) => {
  if (!sessionToken || !sessionToken.includes(".")) return null;

  const [payload, signature] = sessionToken.split(".");
  const expectedSignature = signSession(payload);
  const providedSignature = Buffer.from(signature);
  const expectedSignatureBuffer = Buffer.from(expectedSignature);

  if (
    providedSignature.length !== expectedSignatureBuffer.length ||
    !crypto.timingSafeEqual(providedSignature, expectedSignatureBuffer)
  ) {
    return null;
  }

  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!session.userId || !session.expiresAt || session.expiresAt < Date.now()) {
      return null;
    }

    return session.userId;
  } catch (err) {
    return null;
  }
};

const createSession = (res, userId) => {
  const sessionToken = encodeSession(userId);
  const cookieParts = [
    `sessionId=${encodeURIComponent(sessionToken)}`,
    "HttpOnly",
    "Path=/",
    `Max-Age=${sessionMaxAgeMs / 1000}`,
    "SameSite=Lax"
  ];

  if (isProduction) {
    cookieParts.push("Secure");
  }

  res.setHeader("Set-Cookie", cookieParts.join("; "));
};

const getLoggedInUserId = (req) => {
  const cookies = parseCookies(req.headers.cookie);
  return decodeSession(cookies.sessionId);
};

const requireLogin = (req, res, next) => {
  const userId = getLoggedInUserId(req);
  if (!userId) {
    return res.redirect("/login");
  }

  req.userId = userId;
  next();
};

const renderTodoHome = async (req, res) => {
  const user = await user_info.findById(req.userId).select("username email");
  if (!user) {
    return res.redirect("/login");
  }

  const activeFilter = ["active", "completed"].includes(req.query.filter)
    ? req.query.filter
    : "all";
  const query = { user: req.userId };

  if (activeFilter === "active") {
    query.completed = false;
  }

  if (activeFilter === "completed") {
    query.completed = true;
  }

  const todos = await Todo.find(query).sort({ completed: 1, dueDate: 1, createdAt: -1 });
  const allTodos = await Todo.find({ user: req.userId }).select("completed dueDate");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const stats = {
    total: allTodos.length,
    active: allTodos.filter((todo) => !todo.completed).length,
    completed: allTodos.filter((todo) => todo.completed).length,
    dueToday: allTodos.filter((todo) => {
      if (!todo.dueDate || todo.completed) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate >= today && dueDate < tomorrow;
    }).length
  };

  res.render("home.ejs", { user, todos, stats, activeFilter });
};

const getTodoStats = async (userId) => {
  const allTodos = await Todo.find({ user: userId }).select("completed dueDate");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  return {
    total: allTodos.length,
    active: allTodos.filter((todo) => !todo.completed).length,
    completed: allTodos.filter((todo) => todo.completed).length,
    dueToday: allTodos.filter((todo) => {
      if (!todo.dueDate || todo.completed) return false;
      const dueDate = new Date(todo.dueDate);
      return dueDate >= today && dueDate < tomorrow;
    }).length
  };
};

app.get("/",(req,res)=>{
  if (getLoggedInUserId(req)) {
    return res.redirect("/home");
  }

  res.redirect("/login");
})

app.get("/home", requireLogin, async (req, res) => {
  try {
    await renderTodoHome(req, res);
  } catch (err) {
    console.log(err);
    res.send("Error occurred");
  }
})

app.get("/registration",(req,res)=>{

   res.render("registration.ejs")
})
app.post("/user_registration", async (req, res) => {
  try {
    let { username, email, password } = req.body;
    username = username ? username.trim() : "";
    email = email ? email.trim().toLowerCase() : "";

    if (!username || !email || !password || password.length < 6) {
      return sendAlert(res, "Please fill all fields. Password must be at least 6 characters.", "/registration");
    }

    // check if user already exists
    let existingUser = await user_info.findOne({ email });
    let existingUsername = await user_info.findOne({ username });

    if (existingUser) {
  return sendAlert(res, "User already exists", "/registration");
}
 if (existingUsername) {
  return sendAlert(res, "Username is already taken", "/registration");
}
    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // create user
    const newUser = await user_info.create({
      username,
      email,
      password:hashedPassword
    });
    console.log("user is created ")

    console.log(newUser);

    createSession(res, newUser._id);
    res.redirect("/home");

  } catch (err) {
    console.log(err);
    res.send("Error occurred");
  }
  
});
app.get("/login",(req,res)=>{
  res.render("login.ejs")
})
app.post("/user_login", async (req, res) => {
  try {
    const email = req.body.email ? req.body.email.trim().toLowerCase() : "";
    const { password } = req.body;

    if (!email || !password) {
      return sendAlert(res, "Please enter email and password", "/login");
    }

    let user = await user_info.findOne({ email });

    if (!user) {
      return sendAlert(res, "Email not found", "/login");
    }

    const isMatch = await bcrypt.compare(password, user.password);// this line compate the usere plan text password and the databased encrypted password 


    if (isMatch) {
      createSession(res, user._id);
      return res.redirect("/home");
    } else {
      return sendAlert(res, "Incorrect password", "/login");
    }

  } catch (err) {
    console.log(err);
    res.send("Error occurred");
  }
});

app.post("/todos", requireLogin, async (req, res) => {
  try {
    const { title, note, priority, dueDate } = req.body;

    if (title && title.trim()) {
      await Todo.create({
        user: req.userId,
        title: title.trim(),
        note: note ? note.trim() : "",
        priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
        dueDate: dueDate ? new Date(dueDate) : null
      });
    }

    res.redirect("/home");
  } catch (err) {
    console.log(err);
    res.send("Error occurred");
  }
})

app.post("/todos/:id/toggle", requireLogin, async (req, res) => {
  try {
    const todo = await Todo.findOne({ _id: req.params.id, user: req.userId });

    if (todo) {
      todo.completed = !todo.completed;
      await todo.save();
    }

    if (req.get("accept") && req.get("accept").includes("application/json")) {
      return res.json({
        ok: true,
        completed: todo ? todo.completed : false,
        stats: await getTodoStats(req.userId)
      });
    }

    res.redirect("/home");
  } catch (err) {
    console.log(err);
    if (req.get("accept") && req.get("accept").includes("application/json")) {
      return res.status(500).json({ ok: false });
    }
    res.send("Error occurred");
  }
})

app.post("/todos/:id/delete", requireLogin, async (req, res) => {
  try {
    await Todo.deleteOne({ _id: req.params.id, user: req.userId });

    if (req.get("accept") && req.get("accept").includes("application/json")) {
      return res.json({
        ok: true,
        stats: await getTodoStats(req.userId)
      });
    }

    res.redirect("/home");
  } catch (err) {
    console.log(err);
    if (req.get("accept") && req.get("accept").includes("application/json")) {
      return res.status(500).json({ ok: false });
    }
    res.send("Error occurred");
  }
})

app.post("/logout", (req, res) => {
  const cookieParts = ["sessionId=", "HttpOnly", "Path=/", "Max-Age=0", "SameSite=Lax"];
  if (isProduction) {
    cookieParts.push("Secure");
  }

  res.setHeader("Set-Cookie", cookieParts.join("; "));
  res.redirect("/login");
})

app.get("/login/forgot",(req,res)=>{
  res.render("forgot.ejs")
})

app.post("/login/forgot/otp", async (req,res)=>{
  try {
    const { email } = req.body;
    const user = await user_info.findOne({ email });

    if (!user) {
      return sendAlert(res, "No account found with this email", "/login/forgot");
    }

    const otp = generateOtp();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    await sendOtpMail(user.email, otp);

    res.render("otp.ejs", { email: user.email });
  } catch (err) {
    console.log(err);
    res.send("Error occurred");
  }
})

app.post("/login/forgot/otp/verify", async (req,res)=>{
  try {
    const { email, otp } = req.body;
    const user = await user_info.findOne({ email });

    if (!user || user.otp !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      return sendAlert(res, "Invalid or expired OTP", "/login/forgot");
    }

    res.render("reset_password.ejs", { email, otp });
  } catch (err) {
    console.log(err);
    res.send("Error occurred");
  }
})

app.post("/login/forgot/otp/password", async (req,res)=>{
  try {
    const { email, otp, password } = req.body;
    const user = await user_info.findOne({ email });

    if (!user || user.otp !== otp || !user.otpExpiry || user.otpExpiry < new Date()) {
      return sendAlert(res, "Invalid or expired OTP", "/login/forgot");
    }

    user.password = await bcrypt.hash(password, 10);
    user.otp = null;
    user.otpExpiry = null;
    await user.save();

    return sendAlert(res, "Password reset successfully. Please login.", "/login");
  } catch (err) {
    console.log(err);
    res.send("Error occurred");
  }
})
main()
  .then(() => {
    console.log(`MongoDB connected successfully to database: ${mongoDbName}`);
    app.listen(port, () => {
      console.log(`App is live on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed", err);
    process.exit(1);
  });
