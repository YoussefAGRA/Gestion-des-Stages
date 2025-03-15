const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    console.log("Tentative de connexion:", { email, role });

    // Vérifier le rôle
    if (!['student', 'supervisor', 'admin'].includes(role)) {
      console.log("Rôle invalide:", role);
      return res.status(400).json({ message: "Type d'utilisateur invalide" });
    }

    // Déterminer la table à utiliser
    let table;
    switch (role) {
      case 'student':
        table = 'students';
        break;
      case 'supervisor':
        table = 'teachers';
        break;
      case 'admin':
        table = 'admins';
        break;
    }
    console.log("Table utilisée:", table);

    // Rechercher l'utilisateur
    const [user] = await pool.query(
      `SELECT * FROM ${table} WHERE email = ?`,
      [email]
    );
    console.log("Résultat de la recherche:", user);

    if (!user || user.length === 0) {
      console.log("Utilisateur non trouvé");
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });
    }

    const userData = user[0];
    console.log("Données utilisateur trouvées:", { 
      id: userData.id, 
      email: userData.email, 
      role: role 
    });

    // Vérifier le mot de passe
    const validPassword = await bcrypt.compare(password, userData.password);
    console.log("Mot de passe valide:", validPassword);

    if (!validPassword) {
      console.log("Mot de passe incorrect");
      return res.status(401).json({ message: "Email ou mot de passe incorrect" });
    }

    // Générer le token
    const token = jwt.sign(
      { 
        id: userData.id, 
        email: userData.email, 
        role: role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    console.log("Token généré");

    // Envoyer la réponse
    res.json({
      success: true,
      token,
      data: {
        id: userData.id,
        email: userData.email,
        role: role,
        firstName: userData.firstName,
        lastName: userData.lastName
      }
    });
  } catch (error) {
    console.error("Erreur lors de la connexion:", error);
    res.status(500).json({ message: "Une erreur est survenue lors de la connexion" });
  }
}; 