import { FaWhatsapp } from "react-icons/fa"

function WhatsAppButton() {
  return (
    <a
      href="https://wa.me/9779814186610?text=Hello%20Egamers%20Nepal"
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-float"
    >
      <FaWhatsapp size={30} />
    </a>
  )
}

export default WhatsAppButton