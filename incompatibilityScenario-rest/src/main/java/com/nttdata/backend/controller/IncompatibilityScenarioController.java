package com.nttdata.backend.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.nttdata.backend.beans.ApiError;
import com.nttdata.backend.beans.Assessment;
import com.nttdata.backend.beans.Environment;
import com.nttdata.backend.exceptions.ErrorFormatXMLException;
import com.nttdata.backend.exceptions.ErrorNullContentXMLException;
import com.nttdata.backend.repository.IncompatibilityScenarioRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;

/**
 * REST endpoints for assessment and SBB processing.
 *
 * Responsibilities:
 * - Accept assessments and return computed results.
 * - Update stored assessments on request.
 * - Parse uploaded XML files to extract SBB/ABB information.
 *
 * Error handling:
 * - XML format issues map to HTTP 406 (Not Acceptable).
 * - Other failures map to HTTP 500 (Internal Server Error).
 *
 * CORS:
 * - Assessment endpoints allow localhost UI access during development.
 */
/**
 * Controller for handling incompatibility scenarios.
 */
@RestController
public class IncompatibilityScenarioController {
	
	private IncompatibilityScenarioRepository assessmentRepository;

	public IncompatibilityScenarioController(IncompatibilityScenarioRepository assessmentRepository) {
		this.assessmentRepository = assessmentRepository;
	}
	
	/**
	 * Retrieves an assessment from the backend.
	 *
	 * @param assessment Assessment object in JSON format
	 * @return ResponseEntity with the retrieved Assessment or ApiError
	 */
	/*
	 * Contract notes:
	 * - The request body is expected to be a complete assessment.
	 * - The repository computes derived results and returns a filled model.
	 * - A 406 response indicates XML parsing/formatting issues in dependencies.
	 * - A 500 response indicates unexpected server-side errors.
	 */
	@Operation(summary  = "Get an assessment", description  = "Returns an Assessment", tags = { "assessment" })
	@ApiResponses(value = { 
        @ApiResponse(responseCode  = "200", description  = "Successfully retrieved"),
		@ApiResponse(responseCode = "406", description = "Not Acceptable"),
		@ApiResponse(responseCode = "500", description = "Internal Server Error")
    })
	@CrossOrigin(origins = "http://localhost:4300")
	@PostMapping(path = "/assessment")
	public ResponseEntity<?> getAssessment(@Parameter(description = "Assessment in JSON format") @RequestBody Assessment assessment) {
		Assessment assessmentOut = null;
		try {
			assessmentOut = assessmentRepository.getAssessment(assessment);
		} catch (ErrorFormatXMLException e) {
			ApiError apiError = new ApiError(HttpStatus.NOT_ACCEPTABLE, e.getLocalizedMessage());
			return new ResponseEntity<>(apiError, HttpStatus.NOT_ACCEPTABLE);
		} catch (Exception e) {
			ApiError apiError = new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, e.getLocalizedMessage());
			return new ResponseEntity<>(apiError, HttpStatus.INTERNAL_SERVER_ERROR);
		}
		
		return new ResponseEntity<>(assessmentOut, HttpStatus.OK);
	}	
	
	/**
	 * Updates an existing assessment in the backend.
	 *
	 * @param assessment Assessment object in JSON format
	 * @return ResponseEntity with the updated Assessment or ApiError
	 */
	@Operation(summary  = "Update an assessment", description  = "Returns an updated Assessment", tags = { "assessment" })
	@ApiResponses(value = { 
        @ApiResponse(responseCode  = "200", description  = "Successfully retrieved"),
		@ApiResponse(responseCode = "406", description = "Not Acceptable"),
		@ApiResponse(responseCode = "500", description = "Internal Server Error")
    })
	@CrossOrigin(origins = "http://localhost:4300")
	@PostMapping(path = "/update-assessment")
	public ResponseEntity<?> updateAssessment(@Parameter(description = "Assessment in JSON format") @RequestBody Assessment assessment) {
		Assessment assessmentOut = null;
		try {
			assessmentOut = assessmentRepository.updateAssessment(assessment);
		} catch (ErrorFormatXMLException e) {
			ApiError apiError = new ApiError(HttpStatus.NOT_ACCEPTABLE, e.getLocalizedMessage());
			return new ResponseEntity<>(apiError, HttpStatus.NOT_ACCEPTABLE);
		} catch (Exception e) {
			ApiError apiError = new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, e.getLocalizedMessage());
			return new ResponseEntity<>(apiError, HttpStatus.INTERNAL_SERVER_ERROR);
		}
		
		return new ResponseEntity<>(assessmentOut, HttpStatus.OK);
	}	
	
	/**
	 * Retrieves SBBs and ABBs from an uploaded XML file.
	 *
	 * @param file XML file containing SBB and ABB data
	 * @return ResponseEntity with a list of Environment objects or ApiError
	 */
	@Operation(summary = "Get SBBs and ABBs", description = "Returns SBBs and ABBs", tags = { "sbbabb" })
	@ApiResponses(value = { 
        @ApiResponse(responseCode  = "200", description  = "Successfully retrieved"),
		@ApiResponse(responseCode = "406", description = "Not Acceptable"),
		@ApiResponse(responseCode = "500", description = "Internal Server Error")
    })
	@PostMapping(path = "/sbb", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public ResponseEntity<?> getSBB(@Parameter(description = "XML file with SBB and ABB") @RequestParam("file") MultipartFile file) {
		List<Environment> sbbABBList = null;
		try {
			sbbABBList = assessmentRepository.getSBB(file);
		} catch (ErrorNullContentXMLException e) {
			ApiError apiError = new ApiError(HttpStatus.NOT_ACCEPTABLE, e.getLocalizedMessage());
			return new ResponseEntity<>(apiError, HttpStatus.NOT_ACCEPTABLE);
		} catch (Exception e) {
			ApiError apiError = new ApiError(HttpStatus.INTERNAL_SERVER_ERROR, e.getLocalizedMessage());
			return new ResponseEntity<>(apiError, HttpStatus.INTERNAL_SERVER_ERROR);
		}
		
		return new ResponseEntity<>(sbbABBList, HttpStatus.OK);
	}
}
