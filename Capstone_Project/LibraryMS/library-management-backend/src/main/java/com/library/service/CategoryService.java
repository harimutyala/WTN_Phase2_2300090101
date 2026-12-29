package com.library.service;

import com.library.dto.BookDtos.CategoryRequest;
import com.library.dto.BookDtos.CategoryResponse;
import com.library.entity.Category;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.BookRepository;
import com.library.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class CategoryService {
    private final CategoryRepository categories;
    private final BookRepository books;

    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        return categories.findAll(Sort.by("name")).stream().map(CategoryResponse::from).toList();
    }

    public CategoryResponse create(CategoryRequest request) {
        requireUniqueName(request.name(), null);
        return save(new Category(), request);
    }

    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = find(id);
        requireUniqueName(request.name(), id);
        return save(category, request);
    }

    public void delete(Long id) {
        Category category = find(id);
        if (books.existsByCategoryId(id)) {
            throw new BusinessException("This category is used by books and cannot be deleted");
        }
        categories.delete(category);
    }

    private Category find(Long id) {
        return categories.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }

    private void requireUniqueName(String name, Long ownId) {
        categories.findByNameIgnoreCase(name.trim()).filter(c -> !c.getId().equals(ownId)).ifPresent(c -> {
            throw new BusinessException("A category with this name already exists");
        });
    }

    private CategoryResponse save(Category category, CategoryRequest request) {
        category.setName(request.name().trim());
        category.setDescription(request.description());
        return CategoryResponse.from(categories.save(category));
    }
}
