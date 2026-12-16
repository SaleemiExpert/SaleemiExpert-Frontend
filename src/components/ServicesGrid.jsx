import { Link } from "react-router-dom";

export const ServiceCard = ({ service, showLink = false }) => (
  <div
    style={{
      padding: "clamp(1.5rem, 2vw, 2.5rem)",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "1.5rem",
      backgroundColor: "rgba(255,255,255,0.05)",
      display: "flex",
      flexDirection: "column",
      transition: "transform 0.3s, box-shadow 0.3s, border-color 0.3s",
      cursor: "default",
    }}
    onMouseEnter={(e) => {
      e.currentTarget.style.transform = "translateY(-8px) scale(1.03)";
      e.currentTarget.style.boxShadow = "0 20px 60px rgba(28,155,236,0.19)";
      e.currentTarget.style.borderColor = "#1C9BEC";
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.transform = "translateY(0) scale(1)";
      e.currentTarget.style.boxShadow = "none";
      e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "1rem",
        marginBottom: "1rem",
      }}
    >
      <div
        style={{
          width: "clamp(48px, 4vw, 72px)",
          height: "clamp(48px, 4vw, 72px)",
          borderRadius: "1rem",
          backgroundColor: "rgba(15,123,196,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "clamp(1.25rem, 2vw, 2rem)",
          flex: "none",
        }}
      >
        {service.icon}
      </div>
      <h3
        style={{
          color: "#ffffff",
          fontSize: "clamp(1.1rem, 1.5vw, 1.75rem)",
          fontWeight: 700,
        }}
      >
        {service.title}
      </h3>
    </div>
    <p
      style={{
        color: "#9ca3af",
        lineHeight: 1.7,
        flex: 1,
        fontSize: "clamp(0.875rem, 1.1vw, 1.2rem)",
      }}
    >
      {service.shortDesc}
    </p>
    {showLink && (
      <Link
        to="/services"
        style={{
          marginTop: "1.5rem",
          color: "#1C9BEC",
          fontWeight: 600,
          textDecoration: "none",
          display: "inline-block",
          transition: "transform 0.2s",
          fontSize: "clamp(0.875rem, 1.1vw, 1.2rem)",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.transform = "translateX(4px)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.transform = "translateX(0)")
        }
      >
        Learn More →
      </Link>
    )}
  </div>
);

export const ServicesGrid = ({ services, showLink = false }) => (
  <div className="services-grid">
    {services.map((service) => (
      <ServiceCard key={service._id} service={service} showLink={showLink} />
    ))}
  </div>
);
