
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const {
  getFirestore,
  FieldValue
} = require("firebase-admin/firestore");

const serviceAccount = require("./serviceAccountKey.json");

initializeApp({
  credential: cert(serviceAccount)
});

async function bootstrapAdmin() {
  try {
    const email = "rohitha.evolve26@gmail.com";

    // Find your existing Firebase user
    const user = await getAuth().getUserByEmail(email);

    // Assign Admin permissions
    await getAuth().setCustomUserClaims(user.uid, {
      role: "admin"
    });

    // Create or update Firestore profile
    await getFirestore()
      .collection("users")
      .doc(user.uid)
      .set({
        email: user.email,
        role: "admin",
        status: "active",
        updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });

    console.log("--------------------------------");
    console.log("ADMIN CREATED SUCCESSFULLY!");
    console.log("Email:", user.email);
    console.log("UID:", user.uid);
    console.log("Role: admin");
    console.log("--------------------------------");

  } catch (error) {
    console.error("ADMIN SETUP FAILED:", error);
    process.exitCode = 1;
  }
}

bootstrapAdmin();
