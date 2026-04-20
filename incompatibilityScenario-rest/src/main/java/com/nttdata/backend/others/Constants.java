/**
 * Constants
 */

package com.nttdata.backend.others;

public class Constants {

    private Constants() {
        throw new UnsupportedOperationException("This is a utility class and cannot be instantiated");
    }

	public static final String XPATH_ELEMENT = "//element";
	
	// XPath for relationship nodes linking SBBs and specifications.
	public static final String XPATH_RELATIONSHIPS = "//relationships";
	
	// XPath for property definitions used to tag element metadata.
	public static final String XPATH_PROPERTY_DEFINITION = "//propertyDefinition";
	
	// XML node names and attribute keys used by the parser.
	public static final String NODE_PROPERTIES = "properties";
	
	public static final String ATRIBUTE_DEF_REF = "propertyDefinitionRef";
	
	public static final String ATRIBUTE_NAME = "name";
	
	public static final String ATRIBUTE_EIRA_CONCEPT = "eira:concept";
	
	public static final String ATRIBUTE_DCT_TYPE = "dct:type";
	
	// Legacy property identifiers used in some XML exports.
	public static final String ATRIBUTE_TYPE = "propid-3";
	
	public static final String ATRIBUTE_CONCEPT = "propid-5";
	
	public static final String ATRIBUTE_IDENTIFIER = "identifier";
	
	public static final String ATRIBUTE_RELATIONSHIP = "relationship";
	
	// Interoperability result labels used in scoring.
	public static final String NO_INCOMPATIBILITY = "Not Incompatible";
	
	public static final String LOW_INCOMPATIBILITY = "Slightly Incompatible";
	
	public static final String MEDIUM_LOW_INCOMPATIBILITY = "Moderately Low Incompatible";
	
	public static final String MEDIUM_INCOMPATIBILITY = "Moderately Incompatible";
	
	public static final String HIGH_MEDIUN_INCOMPATIBILITY = "Considerably Medium Incompatible";
	
	public static final String HIGH_INCOMPATIBILITY = "Considerably Incompatible";
	
	public static final String INCOMPATIBILITY = "Incompatible";

	// Canonical tokens for yes/no and scale inputs.
	public static final String YES = "yes";
	
	public static final String NO = "no";
	
	public static final String NOT_APPLICABLE = "Not applicable";
	
	public static final String LOW = "low";
	
	public static final String MEDIUM = "medium";
	
	public static final String HIGH = "high";
	
	public static final String NONE = "none";
	
	// Absolute path to the results combination table used by the backend.
	public static final String RESULTS_COMBINATION_JSON = "";
}
