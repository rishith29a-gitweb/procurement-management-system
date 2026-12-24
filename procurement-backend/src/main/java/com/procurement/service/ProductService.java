package com.procurement.service;

import com.procurement.entity.Product;
import com.procurement.exception.DuplicateResourceException;
import com.procurement.exception.ResourceNotFoundException;
import com.procurement.repository.ProductRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<Product> findAll() {
        return productRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Product findById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    public Product create(Product product) {
        String sku = product.getSku().trim();
        if (productRepository.existsBySku(sku)) {
            throw new DuplicateResourceException("Product SKU already exists: " + sku);
        }
        product.setProductId(null);
        product.setSku(sku);
        if (product.getActive() == null) {
            product.setActive(Boolean.TRUE);
        }
        return productRepository.save(product);
    }

    public Product update(Long id, Product updated) {
        Product existing = findById(id);
        String sku = updated.getSku().trim();
        if (productRepository.existsBySkuAndProductIdNot(sku, id)) {
            throw new DuplicateResourceException("Product SKU already exists: " + sku);
        }
        existing.setSku(sku);
        existing.setProductName(updated.getProductName());
        existing.setDescription(updated.getDescription());
        existing.setUnit(updated.getUnit());
        existing.setStandardPrice(updated.getStandardPrice());
        existing.setActive(updated.getActive() != null ? updated.getActive() : existing.getActive());
        return productRepository.save(existing);
    }

    public void delete(Long id) {
        findById(id);
        productRepository.deleteById(id);
    }
}
