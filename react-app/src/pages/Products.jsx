import { ArrowDown, ArrowRight, ArrowUpRight, CirclePlay, MoveUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import ProductsHeroScene from '../components/ProductsHeroScene.jsx'
import Reveal from '../components/Reveal.jsx'
import TiltCard from '../components/TiltCard.jsx'
import { PRODUCTS } from '../data/products.js'
import usePageMeta from '../hooks/usePageMeta.js'
import '../styles/products.css'

export default function Products() {
  usePageMeta(
    'Products | LexionTech Solution — Software & AI Platforms',
    'Explore LexionTech Solution digital products for operations analytics, AI assistance, and workflow management, built in Pollachi for Coimbatore & global teams.',
  )

  return (
    <div className="page active products-page" id="route-products">
      <section className="products-hero">
        <div className="products-container products-hero-layout">
          <Reveal className="products-hero-copy">
            <p className="products-eyebrow"><span /> OUR PRODUCTS</p>
            <h1>
              Intelligent Products.
              <span className="products-gradient-title">Limitless Possibilities.</span>
            </h1>
            <p className="products-hero-description">
              Discover our collection of intelligent digital products designed to simplify operations,
              connect systems and transform everyday workflows.
            </p>
            <div className="products-hero-actions">
              <Link to="/products#featured-products" className="btn btn-primary">
                Explore Our Products <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn btn-ghost">
                <CirclePlay size={17} aria-hidden="true" /> Request a Demo
              </Link>
            </div>
            <div className="products-hero-proof" aria-label="Product focus">
              <div><strong>03</strong><span>Digital products</span></div>
              <div><strong>Operations</strong><span>Analytics & coordination</span></div>
              <div><strong>AI + Workflow</strong><span>Connected experiences</span></div>
            </div>
          </Reveal>
          <ProductsHeroScene />
        </div>
        <a className="products-scroll-cue" href="#featured-products" aria-label="Scroll to explore products">
          <span>SCROLL TO EXPLORE</span><ArrowDown size={16} aria-hidden="true" />
        </a>
      </section>

      <section className="products-featured section" id="featured-products">
        <div className="products-container">
          <Reveal className="products-section-heading">
            <p className="products-eyebrow"><span /> BUILT WITH PURPOSE</p>
            <h2>Explore Our <span>Digital Products</span></h2>
            <p>Powerful software experiences engineered to solve real operational challenges.</p>
          </Reveal>
          <div className="products-grid">
            {PRODUCTS.map((product, index) => (
              <Reveal
                className="products-card-reveal"
                key={product.id}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <TiltCard className={`products-card products-card-${index + 1}`}>
                  <Link className="products-card-image" to={`/products/${product.id}`} aria-label={`View ${product.title}`}>
                    <img src={product.image} alt={product.imageAlt} loading="lazy" decoding="async" />
                    <span className="products-card-number">PRODUCT {product.number}</span>
                    <span className="products-card-image-arrow"><MoveUpRight size={17} aria-hidden="true" /></span>
                  </Link>
                  <div className="products-card-body">
                    <div className="products-card-category">{product.category}</div>
                    <h3>{product.title}</h3>
                    <p>{product.description}</p>
                    <div className="products-feature-tags" aria-label={`${product.title} features`}>
                      {product.features.map((feature) => <span key={feature}>{feature}</span>)}
                    </div>
                    <Link className="products-explore-link" to={`/products/${product.id}`}>
                      Explore Product <ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="products-final-cta">
        <div className="products-cta-orbit products-cta-orbit-one" />
        <div className="products-cta-orbit products-cta-orbit-two" />
        <div className="products-container products-cta-content">
          <Reveal>
            <p className="products-eyebrow"><span /> YOUR NEXT IDEA STARTS HERE</p>
            <h2>Have a Vision?<br /><span>Let&apos;s Build It.</span></h2>
            <p>From intelligent automation to powerful digital platforms, let&apos;s turn your next idea into something exceptional.</p>
            <Link to="/contact#contact-form" className="btn btn-primary">
              Start a Project <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </Reveal>
          <div className="products-cta-mark" aria-hidden="true">
            <img src="/assets/logo-mark.png" alt="" />
          </div>
        </div>
      </section>
    </div>
  )
}
