import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import { PRODUCTS } from '../data/products.js'
import usePageMeta from '../hooks/usePageMeta.js'
import '../styles/products.css'

export default function ProductDetail() {
  const { slug } = useParams()
  const product = PRODUCTS.find((item) => item.id === slug)

  usePageMeta(
    product ? `${product.title} | LexionTech Solution` : 'Product not found | LexionTech Solution',
    product?.description || 'The requested LexionTech product was not found.',
    { noindex: !product },
  )

  if (!product) {
    return (
      <div className="page active products-page">
        <section className="products-not-found">
          <p className="products-eyebrow"><span /> PRODUCT DETAILS</p>
          <h1>Product not found</h1>
          <p>This product address does not match one of our current products.</p>
          <Link to="/products" className="btn btn-primary">Back to Products</Link>
        </section>
      </div>
    )
  }

  return (
    <div className="page active products-page product-detail-page" id="route-product-detail">
      <section className="products-detail-hero">
        <div className="products-container">
          <Reveal className="products-detail-back">
            <Link to="/products"><ArrowLeft size={16} aria-hidden="true" /> All Products</Link>
          </Reveal>
          <div className="products-detail-layout">
            <Reveal className="products-detail-copy">
              <p className="products-eyebrow"><span /> PRODUCT {product.number} <i /> {product.category}</p>
              <h1>{product.title}</h1>
              <p className="products-detail-description">{product.description}</p>
              <Link to="/contact" className="btn btn-primary">
                Request a Demo <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal className="products-detail-image">
              <img src={product.image} alt={product.imageAlt} fetchPriority="high" />
            </Reveal>
          </div>
        </div>
      </section>
      <section className="products-detail-content section">
        <div className="products-container products-detail-content-grid">
          <Reveal className="products-detail-overview glass">
            <p className="products-eyebrow"><span /> PRODUCT OVERVIEW</p>
            <h2>Designed for real workflows.</h2>
            <p>{product.description}</p>
          </Reveal>
          <Reveal className="products-detail-features glass">
            <p className="products-eyebrow"><span /> CORE CAPABILITIES</p>
            <h2>What it brings together</h2>
            <ul>
              {product.features.map((feature) => (
                <li key={feature}><span><Check size={15} aria-hidden="true" /></span>{feature}</li>
              ))}
            </ul>
          </Reveal>
        </div>
        <div className="products-container products-detail-bottom">
          <p>Have questions about the product?</p>
          <Link to="/contact">Discuss this product <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  )
}
