package com.nttdata.backend.others;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import javax.management.modelmbean.XMLParseException;
import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilder;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.parsers.ParserConfigurationException;
import javax.xml.xpath.XPath;
import javax.xml.xpath.XPathConstants;
import javax.xml.xpath.XPathExpressionException;
import javax.xml.xpath.XPathFactory;

import org.springframework.web.multipart.MultipartFile;
import org.w3c.dom.Document;
import org.w3c.dom.Element;
import org.w3c.dom.Node;
import org.w3c.dom.NodeList;

import com.nttdata.backend.beans.Assessment;
import com.nttdata.backend.beans.Environment;
import com.nttdata.backend.beans.QuestionAnswers;
import com.nttdata.backend.beans.Result;
import com.nttdata.backend.exceptions.ErrorFormatXMLException;

/**
 * Utility class with helper methods for assessments and XML processing.
 * Contains methods to calculate assessment results and parse XML
 * files for Solution Building Blocks (SBB) and Interoperability Specification Contracts (ABB).
 */
public class Utils {

    /**
     * Maps a numeric value to a textual string representing a maturity category.
     *
     * @param value numeric score for a category
     * @return String label for the category
     */
    private static String mapValueToString(double value) {
        if (value >= 0 && value < 20) {
            return "Ad-hoc";
        } else if (value >= 20 && value < 40) {
            return "Opportunistic";
        } else if (value >= 40 && value < 60) {
            return "Essential";
        } else if (value >= 60 && value < 80) {
            return "Sustainable";
        } else {
            return "Seamless";
        }
    }

    /**
     * Maps a global numeric score to a textual global result.
     *
     * @param value numeric global score
     * @return "Not Incompatible" if score >= 80, otherwise "Incompatible"
     */
    private static String mapGlobalResult(double value) {
        return (value >= 80) ? "Not Incompatible" : "Incompatible";
    }

    /**
     * Evaluates an assessment, calculating results per question and the global result.
     *
     * @param assessment Assessment object containing the question answers
     * @return Assessment with calculated Result objects and global result
     * @throws Exception if assessment has invalid configuration (both views and dimensions)
     */
    public static Assessment getAssessment(Assessment assessment) throws Exception {
        // Validate assessment configuration
        if (assessment.isViews() && assessment.isDimensions()) {
            throw new ErrorFormatXMLException("In an assessment there can be no views and dimensions.");
        }

        List<QuestionAnswers> answers = assessment.getAnswerList();
        Map<String, Integer> totalByCategory = new HashMap<>(); // Total questions per category
        Map<String, List<Number>> groupedValues = new HashMap<>(); // Scores per category

        // Iterate over answers to group by interoperability category
        for (QuestionAnswers qa : answers) {
            String key = qa.getInteroperabilityName();
            Number value = qa.getSelectedAnswer().getValue();

            totalByCategory.put(key, totalByCategory.getOrDefault(key, 0) + 1);

            // Only include applicable answers in calculations
            if (!Constants.NOT_APPLICABLE.equals(qa.getSelectedAnswer().getText())) {
                groupedValues.computeIfAbsent(key, k -> new ArrayList<>()).add(value);
            }
        }

        List<Result> resultList = new ArrayList<>();
        double globalSum = 0;
        int globalCount = 0;

        // Calculate category-level averages and map to textual results
        for (String key : totalByCategory.keySet()) {
            List<Number> values = groupedValues.getOrDefault(key, new ArrayList<>());
            int validCount = values.size();

            if (validCount == 0) {
                // No valid answers for this category
                Result r = new Result(key, Constants.NOT_APPLICABLE, 0, Constants.NOT_APPLICABLE);
                resultList.add(r);
                continue;
            }

            // Sum and average numeric values
            double sum = 0;
            for (Number v : values) sum += v.doubleValue();

            double average = sum / validCount;
            int averageInt = (int) Math.round(average);

            // Map numeric average to textual label
            String resultString = mapValueToString(averageInt);
            String interoperabilityResult = averageInt > 80 ? "Not Incompatible" : "Incompatible";

            resultList.add(new Result(key, resultString, averageInt, interoperabilityResult));

            globalSum += sum;
            globalCount += validCount;
        }

        assessment.setResultList(resultList);

        // Compute global assessment result
        if (globalCount > 0) {
            double globalAvg = globalSum / globalCount;
            assessment.setGlobalResult(mapGlobalResult(globalAvg));
        } else {
            assessment.setGlobalResult(Constants.NOT_APPLICABLE);
        }

        return assessment;
    }

    /**
     * Updates an assessment's global result based on its current Result list.
     * Useful when individual question results have been modified.
     *
     * @param assessment Assessment object to update
     * @return Updated Assessment object
     */
    public static Assessment updateAssessment(Assessment assessment) throws Exception {
        List<Result> resultList = assessment.getResultList();

        double globalSum = 0.0;
        int globalCount = 0;

        // Sum all category results
        for (Result r : resultList) {
            if (r != null) {
                globalSum += r.getResultValue();
                globalCount++;
            }
        }

        // Compute global average
        if (globalCount > 0) {
            double globalAvg = globalSum / globalCount;
            assessment.setGlobalResult(mapGlobalResult(globalAvg));
        }

        return assessment;
    }

    /**
     * Parses an uploaded XML file and extracts SBB (Solution Building Block)
     * and ABB (Interoperability Specification Contract) information.
     *
     * @param file Multipart XML file
     * @return List of Environment objects representing SBBs and ABBs
     */
    public List<Environment> getSBB(MultipartFile file) throws Exception {
        List<Environment> environmentList = new ArrayList<>();
        String xml = new String(file.getBytes(), StandardCharsets.UTF_8);

        // Parse XML document
        Document doc = parseXML(xml);
        XPath xPath = XPathFactory.newInstance().newXPath();

        List<String> propidDctType = new ArrayList<>();
        List<String> propidEiraConcept = new ArrayList<>();

        // Extract property definitions
        extractPropertyDefinitions(doc, xPath, propidEiraConcept, propidDctType);

        // Extract SBB/ABB elements and populate environment objects
        extractElements(doc, xPath, propidEiraConcept, propidDctType, environmentList);

        // Merge environments based on relationships
        mergeEnvironmentsFromRelationships(doc, xPath, environmentList);

        return environmentList;
    }

    /**
     * Parses XML string into a Document object with secure processing enabled.
     * Prevents XXE and external entity attacks.
     *
     * @param xml XML content as string
     * @return Parsed Document object
     */
    private Document parseXML(String xml) throws Exception {
        DocumentBuilderFactory factory = DocumentBuilderFactory.newInstance();
        try {
            factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
            factory.setFeature("http://xml.org/sax/features/external-general-entities", false);
            factory.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
            factory.setFeature("http://apache.org/xml/features/nonvalidating/load-external-dtd", false);
            factory.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
        } catch (ParserConfigurationException e) {
            throw new XMLParseException(e, "XML parser configuration failed.");
        }

        DocumentBuilder builder = factory.newDocumentBuilder();
        try (ByteArrayInputStream input = new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8))) {
            return builder.parse(input);
        }
    }

    /**
     * Extracts property definitions from the XML document to populate
     * lists of EIRA concepts and DCT types.
     */
    private void extractPropertyDefinitions(Document doc, XPath xPath, List<String> propidEiraConcept, List<String> propidDctType) throws XPathExpressionException {
        NodeList nodeList = (NodeList) xPath.compile(Constants.XPATH_PROPERTY_DEFINITION)
                .evaluate(doc, XPathConstants.NODESET);

        for (int i = 0; i < nodeList.getLength(); i++) {
            Node node = nodeList.item(i);
            Node idNode = node.getAttributes().getNamedItem(Constants.ATRIBUTE_IDENTIFIER);
            if (idNode == null || idNode.getFirstChild() == null) continue;

            String identifier = idNode.getFirstChild().getNodeValue();
            processChildNodes(node.getChildNodes(), identifier, propidEiraConcept, propidDctType);
        }
    }

    /**
     * Extracts SBB/ABB elements from the XML and populates the environment list.
     *
     * @param propidEiraConcept List of concept identifiers
     * @param propidDctType List of type identifiers
     */
    private void extractElements(Document doc, XPath xPath, List<String> propidEiraConcept, List<String> propidDctType, List<Environment> environmentList) throws XPathExpressionException {
        NodeList nodeList = (NodeList) xPath.compile(Constants.XPATH_ELEMENT)
                .evaluate(doc, XPathConstants.NODESET);

        for (int i = 0; i < nodeList.getLength(); i++) {
            Node elementNode = nodeList.item(i);
            Node idNode = elementNode.getAttributes().getNamedItem(Constants.ATRIBUTE_IDENTIFIER);
            if (idNode == null || idNode.getFirstChild() == null) continue;

            String identifier = idNode.getFirstChild().getNodeValue();
            String name = "";
            Environment environment = new Environment();

            NodeList children = elementNode.getChildNodes();
            boolean isSBB = false;
            boolean isSpecification = false;

            // Iterate over child nodes to extract name and properties
            for (int j = 0; j < children.getLength(); j++) {
                Node child = children.item(j);
                if (child.getNodeType() != Node.ELEMENT_NODE) continue;

                if (Constants.ATRIBUTE_NAME.equals(child.getNodeName()) && child.getFirstChild() != null) {
                    name = child.getFirstChild().getNodeValue();
                } else if (Constants.NODE_PROPERTIES.equals(child.getNodeName())) {
                    NodeList grandChildren = child.getChildNodes();
                    for (int k = 0; k < grandChildren.getLength(); k++) {
                        Node grandChild = grandChildren.item(k);
                        if (grandChild.getNodeType() != Node.ELEMENT_NODE) continue;
                        Node defRefNode = grandChild.getAttributes().getNamedItem(Constants.ATRIBUTE_DEF_REF);
                        if (defRefNode == null || defRefNode.getFirstChild() == null) continue;

                        String ref = defRefNode.getFirstChild().getNodeValue();
                        for (int o = 0; o < grandChild.getChildNodes().getLength(); o++) {
                            Node valueNode = grandChild.getChildNodes().item(o);
                            if (valueNode.getNodeType() != Node.ELEMENT_NODE || valueNode.getFirstChild() == null) continue;

                            String nodeValue = valueNode.getFirstChild().getNodeValue();
                            if (propidDctType.contains(ref) && "eira:InteroperabilitySpecificationContract".equals(nodeValue)) {
                                environment.setSpecificationsId(identifier);
                                environment.setSpecificationsName(name);
                                isSpecification = true;
                            } else if (propidEiraConcept.contains(ref) && "eira:SolutionBuildingBlock".equals(nodeValue)) {
                                environment.setSBBId(identifier);
                                environment.setSBBName(name);
                                isSBB = true;
                            }
                        }
                    }
                }
            }

            // Add environment only if it represents a valid SBB or specification
            if (isSBB || isSpecification) {
                environmentList.add(environment);
            }
        }
    }

    /**
     * Merges environments based on relationships defined in the XML.
     * Ensures that SBBs and ABBs that are linked are combined in a single Environment object.
     */
    private void mergeEnvironmentsFromRelationships(Document doc, XPath xPath, List<Environment> environmentList) throws XPathExpressionException {
        NodeList nodeList = (NodeList) xPath.compile(Constants.XPATH_RELATIONSHIPS)
                .evaluate(doc, XPathConstants.NODESET);

        for (int i = 0; i < nodeList.getLength(); i++) {
            Node relationshipNode = nodeList.item(i);
            NodeList children = relationshipNode.getChildNodes();

            for (int j = 0; j < children.getLength(); j++) {
                Node child = children.item(j);
                if (child.getNodeType() != Node.ELEMENT_NODE || !Constants.ATRIBUTE_RELATIONSHIP.equals(child.getNodeName())) continue;

                String source = child.getAttributes().getNamedItem("source").getFirstChild().getNodeValue();
                String target = child.getAttributes().getNamedItem("target").getFirstChild().getNodeValue();

                Environment envSource = null;
                Environment envTarget = null;

                // Find source and target environments
                for (Environment env : new ArrayList<>(environmentList)) {
                    if (source.equalsIgnoreCase(env.getSBBId()) || source.equalsIgnoreCase(env.getSpecificationsId())) envSource = env;
                    if (target.equalsIgnoreCase(env.getSBBId()) || target.equalsIgnoreCase(env.getSpecificationsId())) envTarget = env;

                    if (envSource != null && envTarget != null) break;
                }

                // Merge environments based on relationship direction
                if (envSource != null && envTarget != null) {
                    environmentList.remove(envSource);
                    environmentList.remove(envTarget);

                    if (envSource.getSBBId() != null && envTarget.getSpecificationsId() != null) {
                        envSource.mergeEnvironment(envTarget);
                        environmentList.add(envSource);
                    } else if (envTarget.getSBBId() != null && envSource.getSpecificationsId() != null) {
                        envTarget.mergeEnvironment(envSource);
                        environmentList.add(envTarget);
                    }
                }
            }
        }
    }

    /**
     * Processes child nodes of a property definition to populate concept and type identifier lists.
     *
     * @param listProDef Child nodes of a property definition
     * @param identifier ID of the property definition
     * @param propidEiraConcept List to add EIRA concept identifiers
     * @param propidDctType List to add DCT type identifiers
     */
    private void processChildNodes(NodeList listProDef, String identifier,
                                   List<String> propidEiraConcept, List<String> propidDctType) {
        for (int g = 0; g < listProDef.getLength(); g++) {
            Node nodeChild = listProDef.item(g);
            if (!(nodeChild instanceof Element) || nodeChild.getFirstChild() == null) continue;

            String name = nodeChild.getFirstChild().getNodeValue();
            if (Constants.ATRIBUTE_EIRA_CONCEPT.equals(name)) {
                propidEiraConcept.add(identifier);
            } else if (Constants.ATRIBUTE_DCT_TYPE.equals(name)) {
                propidDctType.add(identifier);
            }
        }
    }

}
