/**
 * Incompatibility Scenario Repository
 */

package com.nttdata.backend.repository;

import java.util.List;

import org.springframework.stereotype.Repository;
import org.springframework.web.multipart.MultipartFile;

import com.nttdata.backend.beans.Assessment;
import com.nttdata.backend.beans.Environment;
import com.nttdata.backend.exceptions.ErrorNullContentXMLException;
import com.nttdata.backend.others.Utils;

/**
 * Assessment service
 */
@Repository
public class IncompatibilityScenarioRepository {
	
	/**
	 * Method for evaluating an assessment
	 * @param assessment Object Assessment with the information to be assessed
	 * @return Object Assessment with the assessment carried out
	 * @throws Exception
	 */
	public Assessment getAssessment(Assessment assessment) throws Exception {
		// Delegates scoring logic to Utils to keep repository thin.
		return Utils.getAssessment(assessment);
	}
	
	/**
	 * Method for updating an assessment after manual adjustments.
	 * @param assessment Object Assessment with updated results
	 * @return Object Assessment with recalculated global result
	 * @throws Exception
	 */
	public Assessment updateAssessment(Assessment assessment) throws Exception {
		// Recompute global result based on the current result list.
		return Utils.updateAssessment(assessment);
	}
	
	/**
	 * Method for obtaining ABBs and SBBs from an XML file
	 * @param file XML file with the ABBs and SBBs
	 * @return List of SBBABB objects with ABB or SBB information
	 * @throws Exception
	 */
	public List<Environment> getSBB( MultipartFile file ) throws Exception {
		// Fail fast on missing XML to avoid null handling downstream.
		if( file == null ) {
			throw new ErrorNullContentXMLException("The xml file is null ");
		}
		// Parse and extract SBB/ABB data from the XML content.
		Utils utils = new Utils();
		return utils.getSBB(file);
	}
}

