package com.nttdata.backend.beans;

public class Answer {

    private String id = "";
    private String text = "";
    private Number value = 0;
    private Boolean checked = false;

    /**
     * Default constructor.
     */
    public Answer() {
    }

    /**
     * Constructor with all fields.
     */
    public Answer(String id, String text, Number value, Boolean checked) {
        this.id = id;
        this.text = text;
        this.value = value;
        this.checked = checked;
    }

    /**
     * Returns the answer ID.
     */
    public String getId() {
        return id;
    }

    /**
     * Sets the answer ID.
     */
    public void setId(String id) {
        this.id = id;
    }

    /**
     * Returns the answer text.
     */
    public String getText() {
        return text;
    }

    /**
     * Sets the answer text.
     */
    public void setText(String text) {
        this.text = text;
    }

    /**
     * Returns the numeric value.
     */
    public Number getValue() {
        return value;
    }

    /**
     * Sets the numeric value.
     */
    public void setValue(Number value) {
        this.value = value;
    }

    /**
     * Returns whether the answer is checked.
     */
    public Boolean getChecked() {
        return checked;
    }

    /**
     * Sets whether the answer is checked.
     */
    public void setChecked(Boolean checked) {
        this.checked = checked;
    }
}
