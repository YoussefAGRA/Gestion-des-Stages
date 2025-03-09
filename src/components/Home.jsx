import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { StudentIcon, TeacherIcon, AdminIcon } from '../assets/icons';
// Import des images
import homeImage from '../assets/images/homeimg.webp';
// Seconde image pour l'affichage côte à côte
// import secondImage from '../assets/images/stage-management.jpg';
import './Home.css';

// Composant Feature avec icône
function FeatureWithIcon({ icon, title, description, delay }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, amount: 0.3 });
  
  return (
    <motion.div 
      ref={ref}
      className="feature-card"
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ 
        y: -10,
        transition: { duration: 0.3 }
      }}
    >
      <div className="feature-icon">{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
    </motion.div>
  );
}

// Composant Carte utilisateur animée
function UserProfileCard({ Icon, title, description, buttonText, delay }) {
  const ref = useRef(null);
  const navigate = useNavigate();
  const isInView = useInView(ref, { once: false, amount: 0.3 });
  
  const handleClick = () => {
    if (title === "Étudiants") {
      navigate('/register');
    } else if (title === "Enseignants") {
      navigate('/register');
    } else {
      navigate('/register');
    }
  };
  
  return (
    <motion.div 
      ref={ref}
      className="user-profile-card"
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ 
        scale: 1.03,
        boxShadow: "0 20px 30px rgba(0, 0, 0, 0.2)",
        transition: { duration: 0.3 }
      }}
    >
      <div className="profile-icon-container">
        <Icon className="profile-icon" />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      <motion.button 
        className="profile-button"
        onClick={handleClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {buttonText}
      </motion.button>
    </motion.div>
  );
}

function Home() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll();
  
  // Transformations basées sur le défilement
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.8]);
  const y = useTransform(scrollYProgress, [0, 0.2], [0, -100]);
  
  // Effet de parallaxe au défilement
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleRegisterClick = () => {
    navigate('/register');
  };

  const handleLoginClick = () => {
    navigate('/login');
  };

  const handleContactClick = () => {
    navigate('/contact');
  };

  return (
    <div className="home-container">
      {/* Section Hero */}
      <motion.section 
        ref={heroRef}
        className="hero-section"
      >
        <div className="hero-background">
          <div className="animated-gradient"></div>
          <div className="animated-particles"></div>
        </div>
        
        <div className="hero-content-container">
          <motion.div 
            className="hero-text"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="gradient-text"
            >
              Bienvenue sur STAGEHUB !
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Votre partenaire pour une gestion simplifiée et intuitive des stages et projets de fin d'études.
            </motion.p>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="hero-secondary-text"
            >
              Que vous soyez étudiant, enseignant ou responsable académique, STAGEHUB vous offre des outils puissants pour organiser, suivre et réussir vos projets de A à Z.
            </motion.p>
            
            <motion.div 
              className="cta-buttons"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <motion.button 
                className="primary-btn"
                onClick={handleRegisterClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Inscription
              </motion.button>
              
              <motion.button 
                className="secondary-btn"
                onClick={handleLoginClick}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Connexion
              </motion.button>
            </motion.div>
          </motion.div>
          
          <motion.div 
            className="hero-image-container"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="hero-image">
              {/* Décommentez cette ligne pour afficher votre première image */}
              <img src={homeImage} alt="STAGEHUB Platform" className="main-image" />
              
              {/* Formes animées actuelles */}
              <div className="animated-shape shape1"></div>
              <div className="animated-shape shape2"></div>
              <div className="animated-shape shape3"></div>
            </div>
          </motion.div>
        </div>
        
        <motion.div 
          className="scroll-indicator"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 10, 0] }}
          transition={{ 
            opacity: { delay: 1.5, duration: 1 },
            y: { repeat: Infinity, duration: 1.5 }
          }}
        >
          <span></span>
          <p>Découvrez plus</p>
        </motion.div>
      </motion.section>

      {/* Section Caractéristiques */}
      <motion.section 
        className="features-section"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: false, amount: 0.2 }}
      >
        <div className="section-container">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: false }}
          >
            Pourquoi choisir STAGEHUB ?
          </motion.h2>
          
          <div className="features-grid">
            <FeatureWithIcon 
              icon="📋"
              title="Gestion centralisée"
              description="Suivez vos tâches, documents et avancements en toute simplicité."
              delay={0.1}
            />
            
            <FeatureWithIcon 
              icon="🤝"
              title="Collaboration facile"
              description="Connectez étudiants et encadrants pour une expérience fluide."
              delay={0.2}
            />
            
            <FeatureWithIcon 
              icon="🚀"
              title="Réussite garantie"
              description="Optimisez votre temps et concentrez-vous sur ce qui compte vraiment."
              delay={0.3}
            />
          </div>
        </div>
      </motion.section>

      {/* Section Profils Utilisateurs */}
      <motion.section 
        className="profiles-section"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: false, amount: 0.2 }}
      >
        <div className="section-container">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: false }}
          >
            Une solution adaptée à chaque profil
          </motion.h2>
          
          <div className="profiles-grid">
            <UserProfileCard 
              Icon={StudentIcon}
              title="Étudiants"
              description="Soumettez vos documents, suivez vos validations et organisez vos tâches efficacement."
              buttonText="Espace étudiant"
              delay={0.1}
            />
            
            <UserProfileCard 
              Icon={TeacherIcon}
              title="Enseignants"
              description="Validez les stages, notez les projets et suivez facilement les progrès des étudiants."
              buttonText="Espace enseignant"
              delay={0.3}
            />
            
            <UserProfileCard 
              Icon={AdminIcon}
              title="Administrateurs"
              description="Supervisez l'ensemble du processus, gérez les affectations et les données du système."
              buttonText="Administration"
              delay={0.5}
            />
          </div>
        </div>
      </motion.section>

      {/* Section Call-to-Action */}
      <motion.section 
        className="cta-section"
        style={{
          backgroundImage: "linear-gradient(rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.8)), url('/src/assets/back2.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundAttachment: "scroll"
        }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: false, amount: 0.5 }}
      >
        <div className="section-container">
          <motion.div 
            className="cta-content"
          >
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: false }}
            >
              Prêt à simplifier votre gestion de stage ?
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: false }}
            >
              Rejoignez STAGEHUB dès aujourd'hui et concentrez-vous sur l'essentiel
            </motion.p>
            
            <motion.div 
              className="cta-buttons-container"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              viewport={{ once: false }}
            >
              <motion.button 
                className="primary-btn"
                onClick={handleRegisterClick}
                whileHover={{ 
                  scale: 1.1,
                  boxShadow: "0px 0px 20px rgba(26, 95, 122, 0.5)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                Créer un compte
              </motion.button>
              
              <motion.button 
                className="outline-btn"
                onClick={handleContactClick}
                whileHover={{ 
                  scale: 1.1,
                  boxShadow: "0px 0px 20px rgba(255, 255, 255, 0.2)"
                }}
                whileTap={{ scale: 0.95 }}
              >
                Nous contacter
              </motion.button>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}

export default Home; 