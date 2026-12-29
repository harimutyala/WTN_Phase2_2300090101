package com.library.service;

import com.library.dto.CirculationDtos.FineResponse;
import com.library.dto.PageResponse;
import com.library.entity.Fine;
import com.library.entity.FineStatus;
import com.library.exception.BusinessException;
import com.library.exception.ResourceNotFoundException;
import com.library.repository.FineRepository;
import com.library.repository.UserRepository;
import com.library.util.Paging;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;

@Service
@RequiredArgsConstructor
public class FineService {
    private final FineRepository fines;
    private final UserRepository users;
    private final Clock clock;

    @Transactional(readOnly = true)
    public PageResponse<FineResponse> search(Long studentId, FineStatus status, int page, int size) {
        return PageResponse.of(fines.search(studentId, status, Paging.newestFirst(page, size)), FineResponse::from);
    }

    /** Records a payment taken at the desk. */
    @Transactional
    public FineResponse pay(Long id, Long staffId) {
        Fine fine = fines.findById(id).orElseThrow(() -> new ResourceNotFoundException("Fine", id));
        if (fine.getStatus() == FineStatus.PAID) {
            throw new BusinessException("This fine is already paid");
        }
        fine.setStatus(FineStatus.PAID);
        fine.setPaidAt(clock.instant());
        fine.setCollectedBy(users.getReferenceById(staffId));
        return FineResponse.from(fine);
    }
}
